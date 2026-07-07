import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { generateMarketReportPDF } from '../utils/pdfGenerator';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  TrendingUp,
  Info,
  DollarSign,
  Download,
  AlertTriangle,
  MapPin,
  Calendar,
  Scale,
  ChevronRight,
  TrendingDown
} from 'lucide-react';

const MarketForecasting = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [marketData, setMarketData] = useState(null);

  const { register, handleSubmit } = useForm({
    defaultValues: {
      crop: user?.primaryCrop || 'Sugarcane'
    }
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await API.post('/market/predict', data);
      setMarketData(res.data);
    } catch (err) {
      console.error(err);
      alert('Failed to forecast prices. Using local regression curves.');
    } finally {
      setLoading(false);
    }
  };

  // Prepares data for Recharts by joining historical and future prices into a single timeline
  const getChartData = () => {
    if (!marketData) return [];
    const historical = marketData.prediction.historicalPrices.map(h => ({
      name: h.date,
      Historical: h.price,
      Forecast: null
    }));
    
    // Connect forecast line by starting from the last historical point
    const lastHist = historical[historical.length - 1];
    
    const forecast = marketData.prediction.futureForecast.map((f, idx) => ({
      name: f.date,
      Historical: null,
      Forecast: f.price
    }));

    // Insert connector point
    if (lastHist) {
      forecast.unshift({
        name: lastHist.name,
        Historical: lastHist.Historical,
        Forecast: lastHist.Historical
      });
    }

    return [...historical, ...forecast];
  };

  const getRecommendationBadge = (rec) => {
    if (rec === 'Sell Today') {
      return 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20';
    }
    if (rec === 'Wait') {
      return 'bg-orange-500/10 text-orange-500 border border-orange-500/20';
    }
    return 'bg-blue-500/10 text-blue-500 border border-blue-500/20';
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
            <TrendingUp className="w-7 h-7 mr-2 text-primary-500" />
            AI Mandi Price Prediction & Forecasting
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Check live mandi rates, calculate transport offsets, and run time-series regressions to find peak sell dates.
          </p>
        </div>
        {marketData && (
          <button
            onClick={() => generateMarketReportPDF(user, marketData.prediction, marketData.mandis)}
            className="mt-3 sm:mt-0 flex items-center space-x-1.5 px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold hover:shadow transition-colors"
          >
            <Download className="w-4.5 h-4.5" />
            <span>Download PDF Report</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left config selection */}
        <div className="lg:col-span-1">
          <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
              <Scale className="w-5 h-5 mr-1.5 text-primary-500" />
              Crop Selection
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Select Crop for Forecasting</label>
                <select
                  className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100 cursor-pointer"
                  {...register('crop')}
                >
                  <option value="Sugarcane" className="dark:bg-black">Sugarcane (ton)</option>
                  <option value="Tomato" className="dark:bg-black">Tomato (quintal)</option>
                  <option value="Wheat" className="dark:bg-black">Wheat (quintal)</option>
                  <option value="Cotton" className="dark:bg-black">Cotton (quintal)</option>
                  <option value="Rice" className="dark:bg-black">Rice (quintal)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-primary-600 to-emerald-500 text-white font-semibold text-sm rounded-xl hover:shadow-lg active:scale-95 transition-all outline-none duration-150 flex items-center justify-center space-x-2 glow-btn disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <TrendingUp className="w-4.5 h-4.5" />
                    <span>Run AI Forecasting</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right forecast results */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {marketData ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Stats indicators */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {/* Recommendation */}
                  <div className="glass-card p-5 border-l-4 border-l-primary-500 bg-white/40">
                    <span className="text-[10px] font-bold text-gray-500 uppercase">AI Recommendation</span>
                    <div className="flex items-center space-x-2 mt-1.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-black uppercase ${getRecommendationBadge(marketData.prediction.recommendation)}`}>
                        {marketData.prediction.recommendation}
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-2">Best Selling Date: {marketData.prediction.bestSellingDate}</p>
                  </div>

                  {/* Predicted price */}
                  <div className="glass-card p-5 border-l-4 border-l-emerald-500 bg-white/40">
                    <span className="text-[10px] font-bold text-gray-500 uppercase font-sans">Predicted Target Price</span>
                    <h3 className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
                      Rs. {marketData.prediction.predictedPrice}
                    </h3>
                    <p className="text-[10px] text-gray-400 mt-2">Confidence Match: {Math.round(marketData.prediction.confidenceScore * 100)}%</p>
                  </div>

                  {/* Net profit */}
                  <div className="glass-card p-5 border-l-4 border-l-blue-500 bg-white/40">
                    <span className="text-[10px] font-bold text-gray-500 uppercase">Estimated Net Profit</span>
                    <h3 className="text-2xl font-black text-blue-700 dark:text-blue-400 mt-1">
                      Rs. {marketData.prediction.expectedProfit.toLocaleString()}
                    </h3>
                    <p className="text-[10px] text-gray-400 mt-2">Subtracted transport to {marketData.prediction.bestMarket}</p>
                  </div>
                </div>

                {/* Price Charts */}
                <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
                  <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                    <DollarSign className="w-4.5 h-4.5 mr-1 text-primary-500" />
                    Continuous Historical Prices vs AI Forecast Trends (Rs. / unit)
                  </h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={getChartData()} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(22, 163, 74, 0.05)" />
                        <XAxis dataKey="name" stroke="rgba(100, 100, 100, 0.7)" fontSize={11} />
                        <YAxis stroke="rgba(100, 100, 100, 0.7)" fontSize={11} domain={['auto', 'auto']} />
                        <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid rgba(22, 163, 74, 0.2)', borderRadius: '12px' }} />
                        <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '11px' }} />
                        <Line type="monotone" dataKey="Historical" name="Historical Rates" stroke="#22c55e" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} connectNulls={false} />
                        <Line type="monotone" dataKey="Forecast" name="Future Predictions" stroke="#3b82f6" strokeWidth={3} strokeDasharray="5 5" dot={{ r: 4 }} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Nearby markets list comparison */}
                <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
                  <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                    <MapPin className="w-4.5 h-4.5 mr-1 text-primary-500" />
                    Regional Mandi Comparison List (APMCs)
                  </h3>
                  <div className="space-y-3">
                    {marketData.mandis.map((m, idx) => (
                      <div
                        key={idx}
                        className="p-4 border border-primary-500/10 hover:border-primary-500/30 rounded-2xl bg-white/20 dark:bg-black/10 flex flex-col sm:flex-row justify-between items-start sm:items-center transition-transform hover:-translate-y-0.5 duration-200"
                      >
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center">
                            {m.name}
                            {m.name === marketData.prediction.bestMarket && (
                              <span className="ml-2 px-2 py-0.5 bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[9px] font-black rounded-full uppercase tracking-wider">Best Choice</span>
                            )}
                          </h4>
                          <p className="text-xs text-gray-500">Mandi Distance: {m.distance} km from your village</p>
                        </div>
                        <div className="mt-3 sm:mt-0 flex items-center space-x-6 text-xs sm:text-sm">
                          <div className="text-right">
                            <span className="text-xs text-gray-400 block font-normal">Mandi Rate</span>
                            <span className="font-bold text-gray-700 dark:text-gray-300">Rs. {m.currentPrice}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs text-gray-400 block font-normal">Transport Offset</span>
                            <span className="font-bold text-red-500">- Rs. {m.transportCost}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs text-gray-400 block font-normal">Net Payout</span>
                            <span className="font-bold text-emerald-600 dark:text-emerald-400">Rs. {m.netPrice}</span>
                          </div>
                          <ChevronRight className="w-5 h-5 text-gray-300 hidden sm:block" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="glass-card p-12 bg-white/50 dark:bg-[#07190f]/50 flex flex-col items-center justify-center text-center h-full min-h-[400px]">
                <Info className="w-16 h-16 text-primary-500/30 mb-4" />
                <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300">No Crop Forecast Selected</h3>
                <p className="text-xs text-gray-400 max-w-sm mt-1">
                  Select your crop and click Run AI Forecasting in the selection panel to generate pricing prediction models.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default MarketForecasting;
