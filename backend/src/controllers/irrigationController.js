const axios = require('axios');
const mongoose = require('mongoose');
const localDb = require('../utils/localStorageHelper');

// @desc    Calculate smart irrigation recommendation
// @route   POST /api/irrigation/calculate
// @access  Private
exports.calculateIrrigation = async (req, res) => {
  const { crop, farmSize, soilType, soilMoisture, temp, rainProbability } = req.body;

  if (!crop || !farmSize || !soilType || soilMoisture === undefined) {
    return res.status(400).json({ message: 'Crop, farm size, soil type, and soil moisture level are required' });
  }

  try {
    let responseData;

    try {
      // Hit Python FastAPI service
      const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
      const aiResponse = await axios.post(`${aiServiceUrl}/api/recommend-irrigation`, {
        crop,
        farm_size: Number(farmSize),
        soil_type: soilType,
        soil_moisture: Number(soilMoisture),
        temp: temp ? Number(temp) : 30,
        rain_probability: rainProbability ? Number(rainProbability) : 10
      }, { timeout: 3000 });

      responseData = aiResponse.data;
    } catch (aiError) {
      console.warn('FastAPI irrigation service failed, running backend calculations:', aiError.message);
      
      // Local math calculation fallback
      const baseWaterNeededPerAcre = crop.toLowerCase().includes('sugarcane') ? 12000 
                                  : crop.toLowerCase().includes('rice') ? 15000 
                                  : crop.toLowerCase().includes('wheat') ? 8000 
                                  : crop.toLowerCase().includes('tomato') ? 6000 
                                  : 7000; // liters per acre per day
      
      // Adjust based on soil type retention
      let soilMultiplier = 1.0;
      if (soilType === 'Sandy') soilMultiplier = 1.25; // drains fast, needs more water
      if (soilType === 'Clay') soilMultiplier = 0.85; // holds water, needs less

      // Adjust based on current moisture
      const moistureMultiplier = Math.max(0.1, (100 - soilMoisture) / 100);

      // Adjust based on weather factors
      const tempFactor = temp ? (1 + (temp - 30) * 0.03) : 1.0;
      const rainFactor = rainProbability ? Math.max(0.0, 1 - (rainProbability / 100)) : 1.0;

      const dailyLiters = Math.round(baseWaterNeededPerAcre * farmSize * soilMultiplier * moistureMultiplier * tempFactor * rainFactor);
      
      // Calculate pump run time assuming a 3 HP pump (delivers 15,000 liters per hour / 250 liters per minute)
      const flowRateLpm = 250;
      const pumpRunningTimeMinutes = Math.round(dailyLiters / flowRateLpm);

      // Expected water saving compared to standard flood irrigation
      const standardFloodLiters = baseWaterNeededPerAcre * farmSize * 1.5;
      const savingPercentage = Math.max(10, Math.min(65, Math.round(((standardFloodLiters - dailyLiters) / standardFloodLiters) * 100)));

      // Calculate next irrigation time in hours
      let hoursToNext = 24;
      if (soilMoisture > 70) hoursToNext = 48;
      else if (soilMoisture > 50) hoursToNext = 36;
      else if (soilMoisture < 30) hoursToNext = 4;
      
      if (rainProbability > 60) hoursToNext += 24; // delay due to rain

      // Mock weekly schedule
      const calendar = [
        { day: 'Monday', action: soilMoisture < 40 ? 'Irrigate' : 'Skip', duration: `${pumpRunningTimeMinutes} mins`, time: '07:00 AM' },
        { day: 'Wednesday', action: rainProbability > 60 ? 'Skip (Rain)' : 'Irrigate', duration: `${Math.round(pumpRunningTimeMinutes * 0.8)} mins`, time: '07:00 AM' },
        { day: 'Friday', action: 'Irrigate', duration: `${pumpRunningTimeMinutes} mins`, time: '07:00 AM' },
        { day: 'Sunday', action: 'Check Moisture', duration: 'N/A', time: '08:00 AM' }
      ];

      // Mock moisture levels curves (for recharts line chart)
      const moistureCurve = [];
      let currentMockMoisture = soilMoisture;
      for (let i = 0; i < 7; i++) {
        // Moisture drains during the day and increases when watered
        const isWateringDay = i === 0 || i === 2 || i === 4;
        if (isWateringDay) {
          currentMockMoisture = Math.min(95, currentMockMoisture + 30);
        } else {
          currentMockMoisture = Math.max(20, currentMockMoisture - (12 + Math.round(Math.random() * 8)));
        }
        moistureCurve.push({
          day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
          moisture: Math.round(currentMockMoisture),
          optimalMin: 45,
          optimalMax: 80
        });
      }

      // Historical water usage chart data
      const waterUsageHistory = [
        { name: 'Week 1', consumption: Math.round(dailyLiters * 6.5) },
        { name: 'Week 2', consumption: Math.round(dailyLiters * 5.8) },
        { name: 'Week 3', consumption: Math.round(dailyLiters * 6.2) },
        { name: 'Week 4', consumption: Math.round(dailyLiters * 4.9) } // showing decrease/saving
      ];

      responseData = {
        waterRequirement: dailyLiters,
        nextIrrigationTime: `${hoursToNext} hours`,
        waterSavingPercentage: savingPercentage,
        pumpRunningTime: `${pumpRunningTimeMinutes} mins`,
        expectedWaterConsumption: dailyLiters,
        moistureCurve,
        waterUsageHistory,
        calendar
      };
    }

    res.json(responseData);
  } catch (error) {
    console.error('Irrigation calculator error:', error);
    res.status(500).json({ message: 'Server error calculating irrigation needs', error: error.message });
  }
};
