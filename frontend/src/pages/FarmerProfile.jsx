import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useForm } from 'react-hook-form';
import API from '../services/api';
import { motion } from 'framer-motion';
import {
  User,
  Settings,
  Lock,
  History,
  CheckCircle,
  AlertTriangle,
  Layers,
  Sprout,
  Calendar,
  Save,
  Key
} from 'lucide-react';

const FarmerProfile = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [diseaseHistory, setDiseaseHistory] = useState([]);
  const [soilHistory, setSoilHistory] = useState([]);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  // Profile fields form
  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
  } = useForm({
    defaultValues: {
      name: user?.name,
      preferredLanguage: user?.preferredLanguage,
      farmSize: user?.farmSize,
      primaryCrop: user?.primaryCrop,
      state: user?.state,
      district: user?.district,
      village: user?.village,
    }
  });

  // Password fields form
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    watch,
    reset: resetPassword,
    formState: { errors: passwordErrors },
  } = useForm();

  const newPassword = watch('newPassword');

  useEffect(() => {
    fetchHistoryData();
  }, []);

  const fetchHistoryData = async () => {
    try {
      const diseaseRes = await API.get('/disease/history');
      setDiseaseHistory(diseaseRes.data.slice(0, 5)); // show recent 5

      const soilRes = await API.get('/soil/history');
      setSoilHistory(soilRes.data.slice(0, 5)); // show recent 5
    } catch (err) {
      console.warn('Failed to load profile history lists:', err.message);
    }
  };

  const onProfileUpdate = async (data) => {
    setLoading(true);
    setMessage('');
    const res = await updateProfile(data);
    setLoading(false);

    if (res.success) {
      setIsError(false);
      setMessage('Profile settings saved successfully.');
    } else {
      setIsError(true);
      setMessage(res.message);
    }
  };

  const onPasswordChange = async (data) => {
    setLoading(true);
    setMessage('');
    const res = await changePassword({
      oldPassword: data.oldPassword,
      newPassword: data.newPassword
    });
    setLoading(false);

    if (res.success) {
      setIsError(false);
      setMessage('Account password modified successfully.');
      resetPassword();
    } else {
      setIsError(true);
      setMessage(res.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <User className="w-7 h-7 mr-2 text-primary-500" />
          Farmer Account & Profile
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Review profile summaries, modify farm details, change account passwords, and audit diagnostic history logs.
        </p>
      </div>

      {message && (
        <div className={`p-4 rounded-xl text-xs font-semibold border flex items-center space-x-2 ${
          isError ? 'bg-red-500/10 text-red-700 border-red-500/20' : 'bg-green-500/10 text-green-700 border-green-500/20'
        }`}>
          <span>{message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left tabs menu */}
        <div className="lg:col-span-1">
          <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50 space-y-2">
            {[
              { id: 'profile', name: 'Profile Details', icon: Settings },
              { id: 'password', name: 'Security & Password', icon: Lock },
              { id: 'history', name: 'Diagnostic History', icon: History }
            ].map(t => (
              <button
                key={t.id}
                onClick={() => { setActiveTab(t.id); setMessage(''); }}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 text-xs font-semibold rounded-xl border transition-all ${
                  activeTab === t.id
                    ? 'bg-primary-600 text-white border-primary-600 shadow-md'
                    : 'text-gray-600 dark:text-gray-400 border-primary-500/10 hover:bg-primary-500/5'
                }`}
              >
                <t.icon className="w-4.5 h-4.5" />
                <span>{t.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right content viewports */}
        <div className="lg:col-span-3">
          {activeTab === 'profile' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
              <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4">Farmer Details</h3>
              <form onSubmit={handleProfileSubmit(onProfileUpdate)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Farmer Name</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100"
                      {...registerProfile('name', { required: true })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Preferred Language</label>
                    <select
                      className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100 cursor-pointer"
                      {...registerProfile('preferredLanguage')}
                    >
                      <option value="en">English</option>
                      <option value="hi">हिंदी (Hindi)</option>
                      <option value="mr">मराठी (Marathi)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Landholding Size (Acres)</label>
                    <input
                      type="number"
                      step="0.1"
                      className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100"
                      {...registerProfile('farmSize', { required: true })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Primary Crop Type</label>
                    <select
                      className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100 cursor-pointer"
                      {...registerProfile('primaryCrop')}
                    >
                      <option value="Sugarcane">Sugarcane</option>
                      <option value="Tomato">Tomato</option>
                      <option value="Wheat">Wheat</option>
                      <option value="Cotton">Cotton</option>
                      <option value="Rice">Rice</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">State</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-[#dcfce7]/20 border border-primary-500/25 rounded-xl text-sm outline-none text-gray-600 dark:text-gray-400 cursor-not-allowed"
                      {...registerProfile('state')}
                      readOnly
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">District</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100"
                      {...registerProfile('district', { required: true })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Village</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100"
                      {...registerProfile('village', { required: true })}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2.5 bg-gradient-to-r from-primary-600 to-emerald-500 hover:shadow text-white font-semibold text-xs rounded-xl flex items-center space-x-1.5 transition-all active:scale-95 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Settings</span>
                </button>
              </form>
            </motion.div>
          )}

          {activeTab === 'password' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50 max-w-md">
              <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4">Modify Account Password</h3>
              <form onSubmit={handlePasswordSubmit(onPasswordChange)} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Current Password</label>
                  <input
                    type="password"
                    placeholder="Enter current password"
                    className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100"
                    {...registerPassword('oldPassword', { required: 'Old password is required' })}
                  />
                  {passwordErrors.oldPassword && <span className="text-[10px] text-red-500">{passwordErrors.oldPassword.message}</span>}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">New Password</label>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100"
                    {...registerPassword('newPassword', {
                      required: 'New password is required',
                      minLength: { value: 6, message: 'Must be at least 6 characters' }
                    })}
                  />
                  {passwordErrors.newPassword && <span className="text-[10px] text-red-500">{passwordErrors.newPassword.message}</span>}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Confirm New Password</label>
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-800 dark:text-gray-100"
                    {...registerPassword('confirmPassword', {
                      required: 'Please confirm password',
                      validate: (v) => v === newPassword || 'Passwords do not match'
                    })}
                  />
                  {passwordErrors.confirmPassword && <span className="text-[10px] text-red-500">{passwordErrors.confirmPassword.message}</span>}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2.5 bg-gradient-to-r from-primary-600 to-emerald-500 hover:shadow text-white font-semibold text-xs rounded-xl flex items-center space-x-1.5 transition-all active:scale-95 disabled:opacity-50"
                >
                  <Key className="w-4 h-4" />
                  <span>Update Password</span>
                </button>
              </form>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              {/* Recent disease scans */}
              <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                  <Sprout className="w-4.5 h-4.5 mr-1.5 text-primary-500" />
                  Recent Foliage Scans History
                </h3>
                <div className="space-y-3">
                  {diseaseHistory.length === 0 ? (
                    <p className="text-xs text-gray-400">No recent leaf scans recorded.</p>
                  ) : (
                    diseaseHistory.map((d, idx) => (
                      <div key={idx} className="p-3 border border-primary-500/10 rounded-xl bg-white/20 dark:bg-black/10 flex justify-between items-center text-xs">
                        <div>
                          <span className="font-bold text-primary-700 dark:text-primary-400">{d.diseaseName}</span>
                          <span className="text-[10px] text-gray-400 block mt-0.5">Scanned on {new Date(d.createdAt).toLocaleDateString('en-IN')}</span>
                        </div>
                        <span className="px-2.5 py-0.5 bg-primary-100 dark:bg-primary-950/40 text-primary-700 dark:text-primary-400 rounded-full font-bold">
                          {Math.round(d.confidence * 100)}% Match
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Recent soil tests */}
              <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
                  <Layers className="w-4.5 h-4.5 mr-1.5 text-primary-500" />
                  Recent Soil Reports History
                </h3>
                <div className="space-y-3">
                  {soilHistory.length === 0 ? (
                    <p className="text-xs text-gray-400">No recent soil health cards recorded.</p>
                  ) : (
                    soilHistory.map((s, idx) => (
                      <div key={idx} className="p-3 border border-primary-500/10 rounded-xl bg-white/20 dark:bg-black/10 flex justify-between items-center text-xs">
                        <div>
                          <span className="font-bold text-gray-800 dark:text-gray-200">Soil Diagnostic ({s.crop})</span>
                          <span className="text-[10px] text-gray-400 block mt-0.5">Analyzed on {new Date(s.createdAt).toLocaleDateString('en-IN')}</span>
                        </div>
                        <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-full font-bold">
                          Score: {s.healthScore} / 100
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FarmerProfile;
