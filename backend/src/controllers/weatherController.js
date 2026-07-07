const axios = require('axios');
const NodeCache = require('node-cache');
const WeatherHistory = require('../models/WeatherHistory');
const localDb = require('../utils/localStorageHelper');
const mongoose = require('mongoose');

// Cache for 30 minutes to save API requests
const weatherCache = new NodeCache({ stdTTL: 1800, checkperiod: 120 });

// Helper to generate mock Indian agricultural weather data
const generateMockWeatherData = (lat, lon, state, district) => {
  const currentTemp = 28 + Math.round(Math.random() * 8); // 28 to 36 degrees C
  const humidity = 60 + Math.round(Math.random() * 30); // 60 to 90 %
  const windSpeed = 5 + Math.round(Math.random() * 15); // km/h
  const rainProb = Math.round(Math.random() * 100);

  // Hourly forecast (next 12 hours)
  const hourly = [];
  for (let i = 0; i < 12; i++) {
    const hour = (new Date().getHours() + i) % 24;
    hourly.push({
      time: `${hour}:00`,
      temp: currentTemp - 4 + Math.round(Math.random() * 8),
      humidity: Math.min(100, humidity - 15 + Math.round(Math.random() * 30)),
      rainProbability: Math.min(100, Math.max(0, rainProb - 20 + Math.round(Math.random() * 40))),
      windSpeed: Math.max(2, windSpeed - 3 + Math.round(Math.random() * 6)),
      conditions: rainProb > 60 ? 'Heavy Rain' : rainProb > 30 ? 'Light Drizzle' : 'Partly Cloudy'
    });
  }

  // 7-day forecast
  const daily = [];
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  for (let i = 0; i < 7; i++) {
    const dayIndex = (new Date().getDay() + i) % 7;
    const tempMax = 32 + Math.round(Math.random() * 6);
    const tempMin = 22 + Math.round(Math.random() * 4);
    const rProb = Math.min(100, Math.max(0, Math.round(Math.random() * 100)));
    daily.push({
      day: i === 0 ? 'Today' : days[dayIndex],
      tempMax,
      tempMin,
      humidity: 55 + Math.round(Math.random() * 35),
      rainProbability: rProb,
      conditions: rProb > 70 ? 'Thunderstorm' : rProb > 40 ? 'Showers' : rProb > 20 ? 'Scattered Clouds' : 'Sunny',
      windSpeed: 8 + Math.round(Math.random() * 12)
    });
  }

  // AI Advisory Recommendations
  let sowingAdvisory = 'Suitable for sowing. Soil temperature and moisture levels are favorable.';
  let harvestingAdvisory = 'Clear skies predicted. Ideal time to proceed with harvesting.';
  let diseaseRisk = 'Moderate. High humidity might encourage fungal spread like blight. Keep checking leaf undersides.';
  let sprayingAdvisory = 'Recommended. Wind speeds are below 15 km/h, preventing chemical drift.';
  let irrigationAdvisory = 'Can delay irrigation. High rain probability (75%) will naturally water crops.';

  // Alerts
  const alerts = [];
  if (currentTemp > 38) {
    alerts.push({
      title: 'Heatwave Alert',
      severity: 'High',
      message: 'Temperatures expected to exceed 40°C. Irrigate crops in early morning or late evening to prevent moisture stress.'
    });
    sowingAdvisory = 'Not suitable for sowing. High heat will dry out seedlings. Wait for temperature drop.';
    irrigationAdvisory = 'Urgent irrigation required. High soil transpiration rate due to heatwave.';
  }
  if (rainProb > 70) {
    alerts.push({
      title: 'Heavy Rainfall Warning',
      severity: 'Medium',
      message: 'Expected downpour over the next 24 hours. Ensure proper drainage in fields to avoid waterlogging.'
    });
    harvestingAdvisory = 'Harvesting should be delayed. Rain will damage cut crops. Cover harvested produce.';
    sprayingAdvisory = 'Do not spray pesticides/fertilizers today. Rain will wash off chemicals.';
    irrigationAdvisory = 'No irrigation required. Suspend water pump operations.';
    diseaseRisk = 'High. Persistent leaf wetness will trigger blast or downy mildew outbreaks.';
  }

  return {
    current: {
      temp: currentTemp,
      humidity,
      windSpeed,
      rainProbability: rainProb,
      conditions: rainProb > 65 ? 'Raining' : rainProb > 30 ? 'Showers' : 'Sunny',
      location: { lat, lon, state, district }
    },
    hourly,
    daily,
    alerts,
    recommendations: {
      bestSowingDay: sowingAdvisory,
      bestHarvestingDay: harvestingAdvisory,
      diseaseRisk,
      sprayingAdvisory,
      irrigationAdvisory
    }
  };
};

// @desc    Get weather details and AI advisory
// @route   POST /api/weather/forecast
// @access  Private
exports.getWeatherForecast = async (req, res) => {
  const { lat, lon } = req.body;
  const state = req.user.state || 'Maharashtra';
  const district = req.user.district || 'Pune';

  if (!lat || !lon) {
    return res.status(400).json({ message: 'Latitude and longitude coordinates are required' });
  }

  const cacheKey = `weather_${lat.toFixed(2)}_${lon.toFixed(2)}`;
  const cachedData = weatherCache.get(cacheKey);

  if (cachedData) {
    return res.json(cachedData);
  }

  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    let weatherData;

    // Check if OpenWeather API key is provided
    if (process.env.WEATHER_API_KEY) {
      try {
        const apiKey = process.env.WEATHER_API_KEY;
        
        // Fetch real weather from OpenWeatherMap
        const response = await axios.get(
          `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`,
          { timeout: 5000 }
        );

        const list = response.data.list;
        const current = list[0];

        // Format raw OpenWeather response to standard application structure
        const formattedHourly = list.slice(0, 12).map((item) => {
          const dt = new Date(item.dt * 1000);
          return {
            time: `${dt.getHours()}:00`,
            temp: Math.round(item.main.temp),
            humidity: item.main.humidity,
            rainProbability: Math.round((item.pop || 0) * 100),
            windSpeed: Math.round(item.wind.speed * 3.6), // m/s to km/h
            conditions: item.weather[0].main
          };
        });

        // Simple aggregation for 7 days
        const formattedDaily = [];
        const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        for (let i = 0; i < list.length; i += 8) {
          const item = list[i];
          const dt = new Date(item.dt * 1000);
          formattedDaily.push({
            day: i === 0 ? 'Today' : daysOfWeek[dt.getDay()],
            tempMax: Math.round(item.main.temp_max + 2),
            tempMin: Math.round(item.main.temp_min - 2),
            humidity: item.main.humidity,
            rainProbability: Math.round((item.pop || 0) * 100),
            conditions: item.weather[0].main,
            windSpeed: Math.round(item.wind.speed * 3.6)
          });
        }

        // Fetch AI recommendations from python microservice or local rules
        let recommendations = {
          bestSowingDay: 'Suitable for sowing. Soil temperature and moisture levels are favorable.',
          bestHarvestingDay: 'Clear skies predicted. Ideal time to proceed with harvesting.',
          diseaseRisk: 'Moderate. Normal conditions.',
          sprayingAdvisory: 'Recommended. Wind conditions are low.',
          irrigationAdvisory: 'Can irrigate in normal schedules.'
        };

        try {
          const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
          const aiResponse = await axios.post(`${aiServiceUrl}/api/recommend-weather`, {
            temp: current.main.temp,
            humidity: current.main.humidity,
            rain_probability: (current.pop || 0) * 100,
            wind_speed: current.wind.speed * 3.6,
            crop: req.user.primaryCrop
          }, { timeout: 3000 });

          recommendations = aiResponse.data;
        } catch (aiErr) {
          console.warn('FastAPI weather advisory failed, using backend default analyzer:', aiErr.message);
        }

        // Set alerts
        const alerts = [];
        if (current.main.temp > 38) {
          alerts.push({
            title: 'Heatwave Warning',
            severity: 'High',
            message: 'Temperature exceeds 38°C. Extra irrigation advised.'
          });
        }
        if ((current.pop || 0) > 0.7) {
          alerts.push({
            title: 'Heavy Rain Alert',
            severity: 'Medium',
            message: 'Rainfall exceeds 70% probability. Suspend chemical spraying.'
          });
        }

        weatherData = {
          current: {
            temp: Math.round(current.main.temp),
            humidity: current.main.humidity,
            windSpeed: Math.round(current.wind.speed * 3.6),
            rainProbability: Math.round((current.pop || 0) * 100),
            conditions: current.weather[0].main,
            location: { lat, lon, state, district }
          },
          hourly: formattedHourly,
          daily: formattedDaily.slice(0, 7),
          alerts,
          recommendations
        };
      } catch (apiError) {
        console.error('Real weather API failed, falling back to simulator:', apiError.message);
        weatherData = generateMockWeatherData(lat, lon, state, district);
      }
    } else {
      // Direct mock fallback if no API key is specified
      weatherData = generateMockWeatherData(lat, lon, state, district);
    }

    // Cache the compiled forecast
    weatherCache.set(cacheKey, weatherData);

    // Save search log to user history async
    try {
      if (isMongoConnected) {
        await WeatherHistory.create({
          userId: req.user._id,
          lat,
          lon,
          temp: weatherData.current.temp,
          humidity: weatherData.current.humidity,
          windSpeed: weatherData.current.windSpeed,
          conditions: weatherData.current.conditions,
          advisory: weatherData.recommendations.irrigationAdvisory
        });
      } else {
        const history = {
          userId: req.user._id.toString(),
          lat,
          lon,
          temp: weatherData.current.temp,
          humidity: weatherData.current.humidity,
          windSpeed: weatherData.current.windSpeed,
          conditions: weatherData.current.conditions,
          advisory: weatherData.recommendations.irrigationAdvisory
        };
        localDb.saveItem('weather_history', history);
      }
    } catch (dbErr) {
      console.error('Error logging weather history:', dbErr.message);
    }

    res.json(weatherData);
  } catch (error) {
    console.error('Weather forecast handler error:', error);
    res.status(500).json({ message: 'Server error generating weather advisories', error: error.message });
  }
};

// @desc    Get user's weather search history
// @route   GET /api/weather/history
// @access  Private
exports.getWeatherHistory = async (req, res) => {
  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    let history;
    if (isMongoConnected) {
      history = await WeatherHistory.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(10);
    } else {
      const allHistory = localDb.readData('weather_history');
      history = allHistory
        .filter(w => w.userId === req.user._id.toString())
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 10);
    }
    res.json(history);
  } catch (error) {
    console.error('Get weather history error:', error);
    res.status(500).json({ message: 'Server error retrieving weather search history' });
  }
};
