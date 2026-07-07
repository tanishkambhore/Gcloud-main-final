import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import {
  CloudSun,
  Droplet,
  Wind,
  CloudRain,
  AlertTriangle,
  Calendar,
  Activity,
  CheckCircle,
  TrendingUp,
  MapPin,
  RefreshCw
} from 'lucide-react';

const WeatherAdvisory = () => {
  const [loading, setLoading] = useState(true);
  const [weather, setWeather] = useState(null);
  const [coords, setCoords] = useState({ lat: 18.5204, lon: 73.8567 }); // default Pune
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    geolocateFarmer();
  }, []);

  const geolocateFarmer = () => {
    setLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newCoords = {
            lat: position.coords.latitude,
            lon: position.coords.longitude
          };
          setCoords(newCoords);
          fetchForecast(newCoords.lat, newCoords.lon);
        },
        (error) => {
          console.warn('Geolocation failed, using profile coordinates:', error.message);
          // Fallback to Pune coordinates but fetch normally
          fetchForecast(coords.lat, coords.lon);
        }
      );
    } else {
      fetchForecast(coords.lat, coords.lon);
    }
  };

  const fetchForecast = async (lat, lon) => {
    try {
      const res = await API.post('/weather/forecast', { lat, lon });
      setWeather(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to download forecast data.');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[75vh] flex flex-col items-center justify-center space-y-4">
        <RefreshCw className="w-10 h-10 text-primary-500 animate-spin" />
        <p className="text-primary-700 dark:text-primary-300 font-semibold animate-pulse">Detecting farm location & loading weather advisory...</p>
      </div>
    );
  }

  const { current, hourly, daily, alerts, recommendations } = weather;

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
            <CloudSun className="w-7 h-7 mr-2 text-primary-500" />
            Weather Intelligence & AI Advisory
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 flex items-center">
            <MapPin className="w-4 h-4 mr-1 text-primary-500" />
            Active District: {current.location.district}, {current.location.state} ({current.location.lat.toFixed(2)}°N, {current.location.lon.toFixed(2)}°E)
          </p>
        </div>
        <button
          onClick={geolocateFarmer}
          className="mt-3 sm:mt-0 flex items-center space-x-1.5 px-3 py-2 border border-primary-500/20 rounded-xl text-xs font-semibold text-primary-700 dark:text-primary-400 hover:bg-primary-500/10 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh Geolocation</span>
        </button>
      </div>

      {/* Critical Meteorological Warnings */}
      {alerts && alerts.length > 0 && (
        <div className="space-y-3">
          {alerts.map((a, idx) => (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              key={idx}
              className="p-4 bg-orange-500/10 dark:bg-orange-950/20 border border-orange-500/30 text-orange-800 dark:text-orange-300 rounded-2xl flex items-start space-x-3 shadow-md"
            >
              <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm">{a.title} ({a.severity} Severity)</h4>
                <p className="text-xs mt-1 leading-relaxed">{a.message}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Main temperature banner */}
        <div className="md:col-span-2 glass-card p-6 bg-gradient-to-br from-primary-500/20 via-white/50 to-white/30 dark:from-[#0d361c]/50 dark:to-[#05130b]/60 flex items-center justify-between">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Current Forecast</h3>
            <div className="flex items-baseline space-x-1">
              <span className="text-5xl font-black text-primary-700 dark:text-primary-400">{current.temp}°</span>
              <span className="text-xl font-semibold text-gray-600 dark:text-gray-300">C</span>
            </div>
            <p className="text-sm font-bold text-gray-700 dark:text-gray-200 capitalize">{current.conditions}</p>
          </div>
          <CloudSun className="w-20 h-20 text-primary-500 animate-pulse" />
        </div>

        {/* Humidity */}
        <div className="glass-card p-6 flex flex-col justify-between hover:bg-white/60 dark:hover:bg-black/20">
          <div className="flex justify-between items-start">
            <h3 className="text-xs font-bold uppercase text-gray-500 dark:text-gray-400">Soil/Air Humidity</h3>
            <Droplet className="w-5 h-5 text-blue-500" />
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-gray-800 dark:text-gray-100">{current.humidity}%</span>
            <div className="w-full bg-gray-200 dark:bg-gray-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div className="bg-blue-500 h-full" style={{ width: `${current.humidity}%` }}></div>
            </div>
          </div>
        </div>

        {/* Wind Speed */}
        <div className="glass-card p-6 flex flex-col justify-between hover:bg-white/60 dark:hover:bg-black/20">
          <div className="flex justify-between items-start">
            <h3 className="text-xs font-bold uppercase text-gray-500 dark:text-gray-400">Wind Velocity</h3>
            <Wind className="w-5 h-5 text-teal-500" />
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-gray-800 dark:text-gray-100">{current.windSpeed} km/h</span>
            <p className="text-[10px] text-gray-400 mt-2">Safe threshold for spraying: &lt;15 km/h</p>
          </div>
        </div>
      </div>

      {/* AI Recommendation Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sowing advisory */}
        <div className="glass-card p-5 border-l-4 border-l-primary-500 bg-white/40">
          <div className="flex items-center space-x-2 mb-2 text-primary-700 dark:text-primary-400 font-bold text-sm">
            <CheckCircle className="w-5 h-5" />
            <h4>AI Sowing Advisory</h4>
          </div>
          <p className="text-xs md:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            {recommendations.bestSowingDay}
          </p>
        </div>

        {/* Harvesting advisory */}
        <div className="glass-card p-5 border-l-4 border-l-emerald-500 bg-white/40">
          <div className="flex items-center space-x-2 mb-2 text-emerald-700 dark:text-emerald-400 font-bold text-sm">
            <Calendar className="w-5 h-5" />
            <h4>AI Harvesting Windows</h4>
          </div>
          <p className="text-xs md:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            {recommendations.bestHarvestingDay}
          </p>
        </div>

        {/* Pest and Disease advisories */}
        <div className="glass-card p-5 border-l-4 border-l-orange-500 bg-white/40">
          <div className="flex items-center space-x-2 mb-2 text-orange-700 dark:text-orange-400 font-bold text-sm">
            <Activity className="w-5 h-5" />
            <h4>AI Spraying & Disease Risk</h4>
          </div>
          <p className="text-xs md:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            {recommendations.diseaseRisk} {recommendations.sprayingAdvisory}
          </p>
        </div>
      </div>

      {/* Weather Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hourly Temperature area chart */}
        <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4">Hourly Temperature Profile (°C)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourly}>
                <defs>
                  <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(22, 163, 74, 0.05)" />
                <XAxis dataKey="time" stroke="rgba(100, 100, 100, 0.7)" fontSize={11} />
                <YAxis stroke="rgba(100, 100, 100, 0.7)" fontSize={11} domain={['auto', 'auto']} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid rgba(22, 163, 74, 0.2)', borderRadius: '12px' }} />
                <Area type="monotone" dataKey="temp" name="Temperature (°C)" stroke="#22c55e" strokeWidth={2} fillOpacity={1} fill="url(#tempGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Rain probability bar chart */}
        <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
          <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4">Precipitation & Rain Probabilities (%)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(22, 163, 74, 0.05)" />
                <XAxis dataKey="day" stroke="rgba(100, 100, 100, 0.7)" fontSize={11} />
                <YAxis stroke="rgba(100, 100, 100, 0.7)" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid rgba(22, 163, 74, 0.2)', borderRadius: '12px' }} />
                <Bar dataKey="rainProbability" name="Rain Probability (%)" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={35} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 7-Day Forecast Cards */}
      <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
        <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4">7-Day Meteorological Outlook</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
          {daily.map((d, idx) => (
            <div
              key={idx}
              className="p-3 border border-primary-500/10 rounded-xl bg-white/20 dark:bg-black/10 flex flex-col items-center justify-between text-center hover:border-primary-500/30 hover:scale-105 transition-all duration-200"
            >
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400">{d.day}</span>
              <CloudSun className="w-8 h-8 text-primary-500 my-2" />
              <span className="text-[10px] bg-primary-100 dark:bg-primary-950/40 text-primary-700 dark:text-primary-400 px-2 py-0.5 rounded-full font-bold my-1">
                {d.conditions}
              </span>
              <div className="flex space-x-1.5 text-xs font-semibold mt-1">
                <span className="text-gray-800 dark:text-gray-100">{d.tempMax}°</span>
                <span className="text-gray-400">{d.tempMin}°</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WeatherAdvisory;
