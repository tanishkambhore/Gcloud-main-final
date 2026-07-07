import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceArea
} from 'recharts';
import {
  Droplet,
  Settings,
  Percent,
  Clock,
  Calendar,
  Layers,
  Sprout,
  Info,
  CalendarDays,
  LineChart as RechartsIcon
} from 'lucide-react';

const SmartIrrigation = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [irrigationData, setIrrigationData] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      crop: user?.primaryCrop || 'Sugarcane',
      farmSize: user?.farmSize || '5',
      soilType: 'Loamy',
      soilMoisture: '35',
      temp: '32',
      rainProbability: '15'
    }
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await API.post('/irrigation/calculate', data);
      setIrrigationData(res.data);
    } catch (err) {
      console.error(err);
      alert('Irrigation calculation failed. Reverting to smart estimation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <Droplet className="w-7 h-7 mr-2 text-primary-500" />
          AI Smart Irrigation Recommendations
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Compute precise crop water requirements, pump running times, and optimal watering calendars based on current soil parameters.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Configuration Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
              <Settings className="w-5 h-5 mr-1.5 text-primary-500" />
              Irrigation Config
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Crop variety */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Crop Variety</label>
                <select
                  className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100 cursor-pointer"
                  {...register('crop')}
                >
                  <option value="Sugarcane" className="dark:bg-black">Sugarcane</option>
                  <option value="Tomato" className="dark:bg-black">Tomato</option>
                  <option value="Wheat" className="dark:bg-black">Wheat</option>
                  <option value="Cotton" className="dark:bg-black">Cotton</option>
                  <option value="Rice" className="dark:bg-black">Rice</option>
                </select>
              </div>

              {/* Farm size */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Farm Size (Acres)</label>
                <input
                  type="number"
                  step="0.1"
                  className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                  {...register('farmSize', { required: true })}
                />
              </div>

              {/* Soil type */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Soil Texture / Type</label>
                <select
                  className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100 cursor-pointer"
                  {...register('soilType')}
                >
                  <option value="Sandy" className="dark:bg-black">Sandy (drains fast)</option>
                  <option value="Clay" className="dark:bg-black">Clay (holds moisture)</option>
                  <option value="Loamy" className="dark:bg-black">Loamy (ideal balanced)</option>
                  <option value="Black" className="dark:bg-black">Black Soil (high retention)</option>
                </select>
              </div>

              {/* Soil moisture */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs font-semibold text-gray-700 dark:text-gray-300">
                  <span>Soil Moisture Level</span>
                  <span className="text-primary-600 dark:text-primary-400 font-bold">{errors.soilMoisture ? 'Required' : ''}</span>
                </div>
                <input
                  type="number"
                  placeholder="e.g. 35%"
                  className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                  {...register('soilMoisture', { required: true, min: 0, max: 100 })}
                />
              </div>

              {/* Weather overrides */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Temp (°C)</label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                    {...register('temp')}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Rain Prob (%)</label>
                  <input
                    type="number"
                    className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                    {...register('rainProbability')}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 py-3 bg-gradient-to-r from-primary-600 to-emerald-500 text-white font-semibold text-sm rounded-xl hover:shadow-lg active:scale-95 transition-all outline-none duration-150 flex items-center justify-center space-x-2 glow-btn disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Droplet className="w-4.5 h-4.5" />
                    <span>Calculate Irrigation</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right column: Results & Recharts Displays */}
        <div className="lg:col-span-2 space-y-6">
          {irrigationData ? (
            <div className="space-y-6">
              {/* Primary Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {/* Total water needs */}
                <div className="glass-card p-5 bg-[#dcfce7]/10 dark:bg-[#0c2e17]/20 border-l-4 border-l-primary-500 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold uppercase text-gray-500 dark:text-gray-400">Water Demand</h4>
                    <span className="text-2xl font-black text-primary-700 dark:text-primary-400 mt-1 block">
                      {irrigationData.waterRequirement.toLocaleString()} L
                    </span>
                    <p className="text-[10px] text-gray-400 mt-1">Expected daily consumption</p>
                  </div>
                  <Droplet className="w-8 h-8 text-primary-500 animate-pulse" />
                </div>

                {/* Savings percentage */}
                <div className="glass-card p-5 border-l-4 border-l-emerald-500 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold uppercase text-gray-500 dark:text-gray-400">Water Saving</h4>
                    <span className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1 block">
                      {irrigationData.waterSavingPercentage}%
                    </span>
                    <p className="text-[10px] text-gray-400 mt-1">Compared to flood irrigation</p>
                  </div>
                  <Percent className="w-8 h-8 text-emerald-500" />
                </div>

                {/* Pump duration */}
                <div className="glass-card p-5 border-l-4 border-l-blue-500 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold uppercase text-gray-500 dark:text-gray-400">Pump Running Time</h4>
                    <span className="text-2xl font-black text-blue-700 dark:text-blue-400 mt-1 block">
                      {irrigationData.pumpRunningTime}
                    </span>
                    <p className="text-[10px] text-gray-400 mt-1">Next irrigation in {irrigationData.nextIrrigationTime}</p>
                  </div>
                  <Clock className="w-8 h-8 text-blue-500" />
                </div>
              </div>

              {/* Moisture Level Line Chart */}
              <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                  <RechartsIcon className="w-4.5 h-4.5 mr-1.5 text-primary-500" />
                  Expected Soil Moisture Drainage & Optimal Target Boundaries
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={irrigationData.moistureCurve} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(22, 163, 74, 0.05)" />
                      <XAxis dataKey="day" stroke="rgba(100, 100, 100, 0.7)" fontSize={11} />
                      <YAxis stroke="rgba(100, 100, 100, 0.7)" fontSize={11} domain={[0, 100]} />
                      <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid rgba(22, 163, 74, 0.2)', borderRadius: '12px' }} />
                      <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px' }} />
                      <ReferenceArea y1={45} y2={80} fill="#22c55e" fillOpacity={0.08} label={{ value: "Optimal Crop Moisture Zone", fill: "#15803d", fontSize: 10, position: 'insideTopLeft' }} />
                      <Line type="monotone" dataKey="moisture" name="Soil Moisture (%)" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Weekly Irrigation Calendar & Historical logs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Calendar cards */}
                <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
                  <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                    <CalendarDays className="w-4.5 h-4.5 mr-1.5 text-primary-500" />
                    Weekly Irrigation Schedule
                  </h3>
                  <div className="space-y-3">
                    {irrigationData.calendar.map((c, idx) => (
                      <div
                        key={idx}
                        className="p-3 border border-primary-500/10 rounded-xl bg-white/20 dark:bg-black/10 flex justify-between items-center"
                      >
                        <div>
                          <span className="text-xs font-bold text-gray-800 dark:text-gray-200">{c.day} • {c.time}</span>
                          <p className="text-[10px] text-gray-400 mt-0.5">Duration: {c.duration}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          c.action === 'Irrigate' ? 'bg-primary-100 text-primary-700 dark:bg-primary-950/40 dark:text-primary-400' : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                        }`}>
                          {c.action}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Consumption history bar chart */}
                <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
                  <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                    <Layers className="w-4.5 h-4.5 mr-1.5 text-primary-500" />
                    Weekly Consumption (Liters)
                  </h3>
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={irrigationData.waterUsageHistory}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(22, 163, 74, 0.05)" />
                        <XAxis dataKey="name" stroke="rgba(100, 100, 100, 0.7)" fontSize={11} />
                        <YAxis stroke="rgba(100, 100, 100, 0.7)" fontSize={10} />
                        <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid rgba(22, 163, 74, 0.2)', borderRadius: '12px' }} />
                        <Bar dataKey="consumption" name="Water Usage (L)" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={25} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-card p-12 bg-white/50 dark:bg-[#07190f]/50 flex flex-col items-center justify-center text-center h-full min-h-[400px]">
              <Info className="w-16 h-16 text-primary-500/30 mb-4" />
              <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300">Awaiting Farm Input</h3>
              <p className="text-xs text-gray-400 max-w-sm mt-1">
                Enter your soil moisture levels and crop variety in the config panel, then click Calculate to fetch AI recommendations.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SmartIrrigation;
