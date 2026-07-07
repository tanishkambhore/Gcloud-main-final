import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';
import { motion } from 'framer-motion';
import {
  CloudSun,
  AlertOctagon,
  TrendingUp,
  Award,
  Layers,
  Camera,
  MessageSquare,
  Droplet,
  CheckSquare,
  HelpCircle,
  ChevronRight,
  ShieldAlert,
  Sprout
} from 'lucide-react';

const FarmerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [weather, setWeather] = useState(null);
  const [mandiPrice, setMandiPrice] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardDetails();
  }, []);

  const fetchDashboardDetails = async () => {
    setLoading(true);
    try {
      // Fetch location-based weather advisory
      const weatherRes = await API.post('/weather/forecast', { lat: 18.5204, lon: 73.8567 }); // default Pune
      setWeather(weatherRes.data);

      // Fetch market predictions
      const marketRes = await API.post('/market/predict', { crop: user?.primaryCrop || 'Sugarcane' });
      setMandiPrice(marketRes.data);

      // Fetch notifications
      const alertsRes = await API.get('/admin/notifications');
      setAlerts(alertsRes.data.slice(0, 3)); // show top 3 alerts

      // Fetch government schemes
      const schemesRes = await API.get('/admin/schemes');
      setSchemes(schemesRes.data.slice(0, 2)); // show top 2 schemes

      setLoading(false);
    } catch (err) {
      console.warn('Dashboard fetch warning, using cache fallbacks:', err.message);
      setLoading(false);
    }
  };

  const getRecommendedTasks = () => {
    if (!weather) return [];
    const tasks = [];
    const rainProb = weather.current.rainProbability;
    const temp = weather.current.temp;

    if (rainProb > 60) {
      tasks.push('Clear field drainage trenches immediately to prevent crop waterlogging.');
      tasks.push('Suspend all chemical fertilizer spraying programs to prevent runoff.');
    } else {
      tasks.push('Spray organic neem extract to prevent sucking pest infestation.');
      tasks.push('Perform routine NPK checking in dry zones.');
    }

    if (temp > 35) {
      tasks.push('Apply light irrigation in early morning to offset crop heat stress.');
    } else {
      tasks.push('Check soil moisture levels using smart sensors.');
    }

    return tasks;
  };

  if (loading) {
    return (
      <div className="h-[75vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-primary-700 dark:text-primary-300 font-semibold animate-pulse">Assembling farmer dashboard metrics...</p>
      </div>
    );
  }

  const tasks = getRecommendedTasks();

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="p-6 bg-gradient-to-r from-primary-600 to-emerald-500 rounded-3xl text-white shadow-xl relative overflow-hidden">
        {/* Decorative foliage glows */}
        <div className="absolute right-0 bottom-0 opacity-10 translate-y-1/4 translate-x-1/4">
          <Sprout className="w-64 h-64" />
        </div>
        <div className="relative space-y-1">
          <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Farmer Portal</span>
          <h1 className="text-2xl md:text-3xl font-black">Welcome, {user?.name}!</h1>
          <p className="text-xs md:text-sm text-primary-100">
            Farming hub: {user?.village}, {user?.district}, {user?.state} | Primary crop: <span className="font-bold underline">{user?.primaryCrop}</span> ({user?.farmSize} Acres)
          </p>
        </div>
      </div>

      {/* Primary columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: weather & market highlights */}
        <div className="lg:col-span-2 space-y-6">
          {/* Weather & Prices */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Weather widget */}
            {weather && (
              <div className="glass-card p-5 bg-white/50 dark:bg-[#07190f]/50 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-[10px] font-bold text-gray-400 uppercase">Today's Weather</h3>
                    <div className="flex items-baseline mt-1">
                      <span className="text-3xl font-black text-gray-800 dark:text-gray-100">{weather.current.temp}°</span>
                      <span className="text-sm font-semibold text-gray-500">C</span>
                    </div>
                    <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 capitalize">{weather.current.conditions}</span>
                  </div>
                  <CloudSun className="w-12 h-12 text-primary-500" />
                </div>
                <div className="mt-4 pt-3 border-t border-primary-500/10 text-xs text-gray-500 flex justify-between">
                  <span>Rain Prob: {weather.current.rainProbability}%</span>
                  <span>Humidity: {weather.current.humidity}%</span>
                </div>
              </div>
            )}

            {/* Mandi Price widget */}
            {mandiPrice && (
              <div className="glass-card p-5 bg-white/50 dark:bg-[#07190f]/50 flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-[10px] font-bold text-gray-400 uppercase">{user?.primaryCrop} Market Value</h3>
                    <div className="flex items-baseline mt-1">
                      <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">Rs. {mandiPrice.prediction.predictedPrice}</span>
                      <span className="text-[10px] text-gray-400 ml-1">/ unit</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">APMC Center: {mandiPrice.prediction.bestMarket}</p>
                  </div>
                  <TrendingUp className="w-10 h-10 text-emerald-500" />
                </div>
                <div className="mt-4 pt-3 border-t border-primary-500/10 text-xs text-gray-500 flex justify-between">
                  <span>Action: {mandiPrice.prediction.recommendation}</span>
                  <span>Forecast date: {mandiPrice.prediction.bestSellingDate}</span>
                </div>
              </div>
            )}
          </div>

          {/* Recommended tasks checklist */}
          <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
              <CheckSquare className="w-5 h-5 mr-1.5 text-primary-500" />
              Recommended Farm Actions
            </h3>
            <div className="space-y-3">
              {tasks.map((task, idx) => (
                <div key={idx} className="flex items-start space-x-3 p-3 border border-primary-500/5 rounded-xl bg-white/20">
                  <span className="w-5 h-5 rounded-full bg-primary-100 dark:bg-primary-950/40 text-primary-700 dark:text-primary-400 flex items-center justify-center font-bold text-xs flex-shrink-0">
                    {idx + 1}
                  </span>
                  <p className="text-xs md:text-sm text-gray-600 dark:text-gray-300 font-medium">{task}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions Shortcuts */}
          <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4">Quick AI Tool Panel</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { name: 'Scan Leaf', path: '/disease', icon: Camera, color: 'bg-green-500' },
                { name: 'Weather', path: '/weather', icon: CloudSun, color: 'bg-blue-500' },
                { name: 'Irrigation', path: '/irrigation', icon: Droplet, color: 'bg-indigo-500' },
                { name: 'Chat Advisor', path: '/chat', icon: MessageSquare, color: 'bg-purple-500' }
              ].map((btn, idx) => (
                <Link
                  key={idx}
                  to={btn.path}
                  className="p-4 border border-primary-500/10 hover:border-primary-500/30 rounded-2xl bg-white/20 hover:bg-primary-500/5 flex flex-col items-center justify-center text-center transition-all duration-200 hover:-translate-y-1"
                >
                  <div className={`w-10 h-10 rounded-xl ${btn.color} flex items-center justify-center text-white mb-2 shadow`}>
                    <btn.icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{btn.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: urgent alerts and schemes */}
        <div className="lg:col-span-1 space-y-6">
          {/* Urgent AI alerts */}
          <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
              <ShieldAlert className="w-5 h-5 mr-1.5 text-orange-500" />
              Urgent Agricultural Alerts
            </h3>
            <div className="space-y-4">
              {alerts.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-4">No active warnings.</p>
              ) : (
                alerts.map((alert) => (
                  <div
                    key={alert._id || alert.id}
                    className="p-3 border border-orange-500/10 rounded-xl bg-orange-500/5 text-xs space-y-1.5"
                  >
                    <div className="flex items-center space-x-1.5 text-orange-700 dark:text-orange-400 font-bold">
                      <AlertOctagon className="w-4 h-4" />
                      <span>{alert.title}</span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed font-semibold">{alert.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Government schemes catalog */}
          <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                <Award className="w-5 h-5 mr-1.5 text-primary-500" />
                Latest Government Schemes
              </h3>
              <div className="space-y-4">
                {schemes.map(s => (
                  <div
                    key={s._id || s.id}
                    className="p-3 border border-primary-500/10 rounded-xl bg-white/20 dark:bg-black/10 space-y-1"
                  >
                    <h4 className="text-xs font-bold text-gray-800 dark:text-gray-200">{s.title}</h4>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">{s.description}</p>
                    <a
                      href={s.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-primary-600 dark:text-primary-400 font-bold hover:underline inline-flex items-center mt-1"
                    >
                      <span>Read Eligibility & Apply</span>
                      <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
            <Link
              to="/admin"
              className="w-full text-center py-2 border border-primary-500/25 dark:border-primary-500/15 hover:bg-primary-500/5 text-primary-700 dark:text-primary-400 text-xs font-bold rounded-xl mt-4 block"
            >
              View All Published Programs
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FarmerDashboard;
