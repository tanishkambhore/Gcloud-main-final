import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  Users,
  ScanEye,
  Layers,
  Bell,
  Settings,
  PlusCircle,
  Trash2,
  AlertTriangle,
  Info,
  Calendar,
  UserCheck
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [farmers, setFarmers] = useState([]);
  const [reports, setReports] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [activeTab, setActiveTab] = useState('stats');
  const [loading, setLoading] = useState(true);

  // Forms
  const { register: registerScheme, handleSubmit: handleSchemeSubmit, reset: resetScheme } = useForm();
  const { register: registerAlert, handleSubmit: handleAlertSubmit, reset: resetAlert } = useForm();

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const statsRes = await API.get('/admin/stats');
      setStats(statsRes.data);

      const farmersRes = await API.get('/admin/farmers');
      setFarmers(farmersRes.data);

      const reportsRes = await API.get('/admin/disease-reports');
      setReports(reportsRes.data);

      const schemesRes = await API.get('/admin/schemes');
      setSchemes(schemesRes.data);

      setLoading(false);
    } catch (err) {
      console.error('Error fetching admin details:', err.message);
      setLoading(false);
    }
  };

  const onAddScheme = async (data) => {
    try {
      await API.post('/admin/scheme', data);
      alert('Government scheme added successfully!');
      resetScheme();
      fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const onSendAlert = async (data) => {
    try {
      await API.post('/admin/notification', data);
      alert('Alert broadcasted successfully to all farmers!');
      resetAlert();
      fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const onDeleteFarmer = async (id) => {
    if (!confirm('Are you sure you want to remove this farmer profile?')) return;
    try {
      await API.delete(`/admin/farmer/${id}`);
      fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const onDeleteScheme = async (id) => {
    if (!confirm('Remove this scheme?')) return;
    try {
      await API.delete(`/admin/scheme/${id}`);
      fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  const COLORS = ['#22c55e', '#ec4899', '#eab308', '#3b82f6', '#a855f7'];

  if (loading) {
    return (
      <div className="h-[75vh] flex flex-col items-center justify-center space-y-4">
        <Users className="w-10 h-10 text-primary-500 animate-spin" />
        <p className="text-primary-700 dark:text-primary-300 font-semibold animate-pulse">Loading administration data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <Settings className="w-7 h-7 mr-2 text-primary-500 animate-spin" />
          Admin Control Center
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Monitor user demographics, moderate crop health diagnostics, publish schemes, and dispatch emergency alerts.
        </p>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-primary-500/10 text-sm overflow-x-auto">
        {[
          { id: 'stats', name: 'Usage Analytics', icon: Users },
          { id: 'farmers', name: 'Manage Farmers', icon: UserCheck },
          { id: 'scans', name: 'Disease Database', icon: ScanEye },
          { id: 'schemes', name: 'Publish Schemes', icon: Layers },
          { id: 'alerts', name: 'Broadcast Alerts', icon: Bell }
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex items-center space-x-1.5 px-4 py-2 border-b-2 font-medium whitespace-nowrap transition-all ${
              activeTab === t.id
                ? 'border-primary-500 text-primary-600 dark:text-primary-400 font-bold'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <t.icon className="w-4 h-4" />
            <span>{t.name}</span>
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === 'stats' && stats && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            {/* Stats Summary row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { name: 'Farmers Registered', count: stats.stats.totalFarmers, icon: Users, color: 'text-green-500 bg-green-500/10 border-green-500/10' },
                { name: 'Foliage Scans Run', count: stats.stats.totalDiseaseScans, icon: ScanEye, color: 'text-pink-500 bg-pink-500/10 border-pink-500/10' },
                { name: 'Soil Reports Issued', count: stats.stats.totalSoilReports, icon: Layers, color: 'text-blue-500 bg-blue-500/10 border-blue-500/10' },
                { name: 'Emergency Alerts Sent', count: stats.stats.totalAlertsSent, icon: Bell, color: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/10' }
              ].map((c, idx) => (
                <div key={idx} className={`glass-card p-5 flex items-center justify-between border ${c.color}`}>
                  <div>
                    <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">{c.name}</span>
                    <span className="text-3xl font-black mt-2 block">{c.count}</span>
                  </div>
                  <c.icon className="w-10 h-10 flex-shrink-0 opacity-80" />
                </div>
              ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Monthly scans */}
              <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4">Monthly Crop Diagnostic Volume</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.analytics.monthlyDiseaseTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(22, 163, 74, 0.05)" />
                      <XAxis dataKey="month" stroke="rgba(100, 100, 100, 0.7)" fontSize={11} />
                      <YAxis stroke="rgba(100, 100, 100, 0.7)" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid rgba(22, 163, 74, 0.2)', borderRadius: '12px' }} />
                      <Bar dataKey="scans" name="Foliage Scans" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={30} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Crop distributions */}
              <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50 flex flex-col justify-between">
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4">Farmer Crop Demographics (%)</h3>
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.analytics.cropDistributions}
                        cx="50%"
                        cy="50%"
                        outerRadius={70}
                        innerRadius={45}
                        dataKey="value"
                        labelLine={false}
                      >
                        {stats.analytics.cropDistributions.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center flex-wrap gap-4 mt-2">
                  {stats.analytics.cropDistributions.map((entry, index) => (
                    <div key={index} className="flex items-center space-x-1.5 text-xs">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                      <span className="text-gray-600 dark:text-gray-400 font-semibold">{entry.name} ({entry.value}%)</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'farmers' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4">Farmer Database</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs md:text-sm">
                <thead>
                  <tr className="border-b border-primary-500/10 text-gray-500 uppercase tracking-wider font-bold">
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Mobile</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Farming Hub</th>
                    <th className="py-3 px-4">Land Size</th>
                    <th className="py-3 px-4">Primary Crop</th>
                    <th className="py-3 px-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary-500/10 text-gray-700 dark:text-gray-300">
                  {farmers.map(f => (
                    <tr key={f._id || f.id} className="hover:bg-primary-500/5 transition-colors">
                      <td className="py-3.5 px-4 font-bold">{f.name}</td>
                      <td className="py-3.5 px-4">{f.mobile}</td>
                      <td className="py-3.5 px-4 font-medium">{f.email}</td>
                      <td className="py-3.5 px-4">{f.village}, {f.district}</td>
                      <td className="py-3.5 px-4">{f.farmSize} Acres</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 bg-primary-100 dark:bg-primary-950/40 text-primary-700 dark:text-primary-400 text-xs rounded-full font-bold">
                          {f.primaryCrop}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => onDeleteFarmer(f._id || f.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === 'scans' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4">AI Diagnostic Log History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs md:text-sm">
                <thead>
                  <tr className="border-b border-primary-500/10 text-gray-500 uppercase tracking-wider font-bold">
                    <th className="py-3 px-4">Farmer</th>
                    <th className="py-3 px-4">Diagnosis Target</th>
                    <th className="py-3 px-4">Severity</th>
                    <th className="py-3 px-4">Confidence</th>
                    <th className="py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-primary-500/10 text-gray-700 dark:text-gray-300">
                  {reports.map(r => (
                    <tr key={r._id || r.id} className="hover:bg-primary-500/5 transition-colors">
                      <td className="py-3.5 px-4 font-bold">{r.userId?.name || 'Local User'}</td>
                      <td className="py-3.5 px-4 font-medium text-primary-700 dark:text-primary-400">{r.diseaseName}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          r.severity === 'High' ? 'bg-red-500/10 text-red-500' : r.severity === 'Medium' ? 'bg-orange-500/10 text-orange-500' : 'bg-green-500/10 text-green-500'
                        }`}>
                          {r.severity}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold">{Math.round(r.confidence * 100)}% Match</td>
                      <td className="py-3.5 px-4 text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === 'schemes' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form */}
            <div className="lg:col-span-1 glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
              <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                <PlusCircle className="w-4.5 h-4.5 mr-1.5 text-primary-500" />
                Publish Scheme
              </h3>
              <form onSubmit={handleSchemeSubmit(onAddScheme)} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Scheme Title</label>
                  <input
                    type="text"
                    placeholder="e.g. PM Kisan Nidhi"
                    className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100"
                    {...registerScheme('title', { required: true })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Description</label>
                  <textarea
                    placeholder="Briefly explain the scheme goals"
                    rows="3"
                    className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100"
                    {...registerScheme('description', { required: true })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Eligibility Criteria</label>
                  <input
                    type="text"
                    placeholder="Who is eligible?"
                    className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100"
                    {...registerScheme('eligibility', { required: true })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">External URL Link</label>
                  <input
                    type="text"
                    placeholder="https://scheme.gov.in"
                    className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100"
                    {...registerScheme('link')}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-primary-600 to-emerald-500 text-white font-semibold text-xs rounded-xl shadow-md"
                >
                  Publish Scheme
                </button>
              </form>
            </div>

            {/* List */}
            <div className="lg:col-span-2 glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
              <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4">Published Government Schemes</h3>
              <div className="space-y-4">
                {schemes.map(s => (
                  <div
                    key={s._id || s.id}
                    className="p-4 border border-primary-500/10 rounded-2xl bg-white/20 dark:bg-black/10 flex justify-between items-start"
                  >
                    <div className="space-y-1.5 pr-4">
                      <h4 className="text-sm font-bold text-gray-800 dark:text-gray-200">{s.title}</h4>
                      <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{s.description}</p>
                      <div className="flex items-center space-x-2 text-[10px] text-gray-400">
                        <span className="font-bold text-primary-600 dark:text-primary-400">Eligible: </span>
                        <span>{s.eligibility}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => onDeleteScheme(s._id || s.id)}
                      className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors flex-shrink-0"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'alerts' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-xl mx-auto glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
              <Bell className="w-5 h-5 mr-1.5 text-primary-500 animate-bounce" />
              Broadcast Emergency Alert
            </h3>
            <form onSubmit={handleAlertSubmit(onSendAlert)} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Alert Title</label>
                <input
                  type="text"
                  placeholder="e.g. Heavy Rainfall Imminent"
                  className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100"
                  {...registerAlert('title', { required: true })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Alert Category</label>
                <select
                  className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100 cursor-pointer"
                  {...registerAlert('type')}
                >
                  <option value="weather">Weather (Storms, Heatwaves, Rains)</option>
                  <option value="disease">Disease (Outbreaks, Pest Warnings)</option>
                  <option value="price">Price (Market Updates, Mandi spikes)</option>
                  <option value="scheme">Scheme (Govt support Announcements)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Alert Message Description</label>
                <textarea
                  placeholder="Provide details and actionable farming guidelines"
                  rows="4"
                  className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100"
                  {...registerAlert('message', { required: true })}
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-red-600 to-orange-500 hover:shadow-lg text-white font-semibold text-sm rounded-xl transition-all"
              >
                Broadcast Alert to Farmers
              </button>
            </form>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
