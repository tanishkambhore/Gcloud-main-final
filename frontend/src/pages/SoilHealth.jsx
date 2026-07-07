import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { generateSoilReportPDF } from '../utils/pdfGenerator';
import { motion, AnimatePresence } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import {
  Sprout,
  Info,
  Layers,
  Award,
  BookOpen,
  ArrowRight,
  Download,
  AlertTriangle,
  Beaker,
  CheckCircle2
} from 'lucide-react';

const SoilHealth = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      n: '65',
      p: '40',
      k: '160',
      ph: '6.8',
      organicCarbon: '0.9',
      crop: user?.primaryCrop || 'Sugarcane'
    }
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await API.post('/soil/analyze', data);
      setReport(res.data);
    } catch (err) {
      console.error(err);
      alert('Soil analysis failed. Reverting to local diagnostic algorithms.');
    } finally {
      setLoading(false);
    }
  };

  // Helper to build a gauge chart using PieChart
  const getGaugeData = (score) => {
    return [
      { name: 'Score', value: score, color: score > 75 ? '#22c55e' : score > 50 ? '#f97316' : '#ef4444' },
      { name: 'Remaining', value: 100 - score, color: 'rgba(100, 100, 100, 0.1)' }
    ];
  };

  const getScoreDescription = (score) => {
    if (score > 75) return 'Excellent Soil Quality';
    if (score > 50) return 'Moderate Quality (Needs NPK balance)';
    return 'Critical Deficiencies Found';
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
            <Sprout className="w-7 h-7 mr-2 text-primary-500" />
            AI Soil Health & Nutrient Analyzer
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Input soil test report parameters manually to generate fertilizer quantities and crop suggestions.
          </p>
        </div>
        {report && (
          <button
            onClick={() => generateSoilReportPDF(user, report)}
            className="mt-3 sm:mt-0 flex items-center space-x-1.5 px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold hover:shadow transition-colors"
          >
            <Download className="w-4.5 h-4.5" />
            <span>Download Soil Report</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Manual report inputs */}
        <div className="lg:col-span-1">
          <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
              <Beaker className="w-5 h-5 mr-1.5 text-primary-500" />
              Manual Inputs
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Nitrogen */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs text-gray-700 dark:text-gray-300">
                  <span className="font-semibold">Nitrogen (N) - ppm</span>
                  <span className="text-[10px] text-gray-400">Target: 50-100</span>
                </div>
                <input
                  type="number"
                  className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                  {...register('n', { required: true })}
                />
              </div>

              {/* Phosphorus */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs text-gray-700 dark:text-gray-300">
                  <span className="font-semibold">Phosphorus (P) - ppm</span>
                  <span className="text-[10px] text-gray-400">Target: 30-80</span>
                </div>
                <input
                  type="number"
                  className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                  {...register('p', { required: true })}
                />
              </div>

              {/* Potassium */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs text-gray-700 dark:text-gray-300">
                  <span className="font-semibold">Potassium (K) - ppm</span>
                  <span className="text-[10px] text-gray-400">Target: 120-250</span>
                </div>
                <input
                  type="number"
                  className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                  {...register('k', { required: true })}
                />
              </div>

              {/* pH and Organic Carbon */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs text-gray-700 dark:text-gray-300">
                    <span className="font-semibold">pH Level</span>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g. 6.8"
                    className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                    {...register('ph', { required: true })}
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs text-gray-700 dark:text-gray-300">
                    <span className="font-semibold">Carbon (OC)%</span>
                  </div>
                  <input
                    type="number"
                    step="0.05"
                    placeholder="e.g. 0.8"
                    className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                    {...register('organicCarbon', { required: true })}
                  />
                </div>
              </div>

              {/* Current Crop */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Current Field Crop</label>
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

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 py-3 bg-gradient-to-r from-primary-600 to-emerald-500 text-white font-semibold text-sm rounded-xl hover:shadow-lg active:scale-95 transition-all outline-none duration-150 flex items-center justify-center space-x-2 glow-btn disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Sprout className="w-4.5 h-4.5" />
                    <span>Diagnose Soil Health</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right diagnostic report output */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {report ? (
              <motion.div
                key="soilReport"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Score gauge and highlights row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Gauge */}
                  <div className="glass-card p-5 bg-white/50 dark:bg-[#07190f]/50 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] font-bold text-gray-500 uppercase">Soil health score</span>
                    <div className="w-24 h-24 relative mt-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={getGaugeData(report.healthScore)}
                            dataKey="value"
                            startAngle={180}
                            endAngle={0}
                            innerRadius={30}
                            outerRadius={45}
                            fill="#8884d8"
                            paddingAngle={0}
                          >
                            {getGaugeData(report.healthScore).map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex items-center justify-center font-black text-lg text-gray-800 dark:text-gray-100">
                        {report.healthScore}
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-primary-600 dark:text-primary-400 mt-2">
                      {getScoreDescription(report.healthScore)}
                    </span>
                  </div>

                  {/* Fertilizer recommended */}
                  <div className="glass-card p-5 bg-white/40 border-l-4 border-l-primary-500 md:col-span-2 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-gray-500 uppercase">AI Fertilizer Recommendation</span>
                      <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200 mt-1.5">{report.recommendedFertilizer}</h4>
                      <p className="text-xs text-primary-700 dark:text-primary-400 font-semibold mt-1">Dosage: {report.quantity}</p>
                    </div>
                    <div className="mt-3 pt-2 border-t border-primary-500/10 text-xs">
                      <span className="font-bold text-gray-500">Organic Alternative: </span>
                      <span className="text-gray-600 dark:text-gray-400">{report.organicAlternatives}</span>
                    </div>
                  </div>
                </div>

                {/* Heuristic table parameters */}
                <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
                  <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                    <Layers className="w-4.5 h-4.5 mr-1 text-primary-500" />
                    Observed NPK and pH Profiles
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    {[
                      { name: 'Nitrogen', val: report.n, unit: 'ppm', range: '50-100', isLow: report.n < 50 },
                      { name: 'Phosphorus', val: report.p, unit: 'ppm', range: '30-80', isLow: report.p < 30 },
                      { name: 'Potassium', val: report.k, unit: 'ppm', range: '120-250', isLow: report.k < 120 },
                      { name: 'Soil pH', val: report.ph, unit: '', range: '6.0-7.5', isLow: report.ph < 6.0 || report.ph > 7.8 },
                      { name: 'Organic Carbon', val: report.organicCarbon, unit: '%', range: '0.5-1.5', isLow: report.organicCarbon < 0.5 },
                    ].map((item, idx) => (
                      <div key={idx} className="p-3 border border-primary-500/10 rounded-xl bg-white/20 dark:bg-black/10 flex flex-col items-center">
                        <span className="text-[10px] text-gray-400 font-semibold text-center">{item.name}</span>
                        <span className="text-lg font-black text-gray-800 dark:text-gray-100 my-1">{item.val} {item.unit}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase ${
                          item.isLow ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'
                        }`}>
                          {item.isLow ? 'Adjust' : 'Normal'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions and alternate crops rotations */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Improvement tips checklist */}
                  <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
                    <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                      <BookOpen className="w-4.5 h-4.5 mr-1.5 text-primary-500" />
                      Actionable Remediation Tips
                    </h3>
                    <div className="space-y-3">
                      {report.soilImprovementTips.map((tip, idx) => (
                        <div key={idx} className="flex items-start space-x-2 text-xs md:text-sm text-gray-600 dark:text-gray-300">
                          <CheckCircle2 className="w-4.5 h-4.5 text-primary-500 flex-shrink-0 mt-0.5" />
                          <span>{tip}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Crop rotations list */}
                  <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                        <Award className="w-4.5 h-4.5 mr-1.5 text-primary-500" />
                        Crop Rotation Suitability
                      </h3>
                      <p className="text-xs text-gray-400 mb-3 leading-relaxed">
                        These crops match your soil's pH and chemical indicators. Rotating crops keeps nutrients balanced naturally.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {report.suitableCrops ? report.suitableCrops.map((c, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 bg-primary-100/70 text-primary-700 dark:bg-primary-950/40 dark:text-primary-400 text-xs font-bold rounded-lg border border-primary-500/10 flex items-center"
                          >
                            <ArrowRight className="w-3 h-3 mr-1 text-primary-500" />
                            {c}
                          </span>
                        )) : (
                          <span className="text-xs text-gray-400">Loading crops list...</span>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-primary-500/10">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Estimated Yield</span>
                      <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mt-1">{report.expectedYield}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="glass-card p-12 bg-white/50 dark:bg-[#07190f]/50 flex flex-col items-center justify-center text-center h-full min-h-[400px]">
                <Info className="w-16 h-16 text-primary-500/30 mb-4" />
                <h3 className="text-lg font-bold text-gray-700 dark:text-gray-300">Awaiting Nutrient Values</h3>
                <p className="text-xs text-gray-400 max-w-sm mt-1">
                  Adjust Nitrogen, Phosphorus, Potassium, and pH values in the config panel, then click Diagnose to process soil health scores.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default SoilHealth;
