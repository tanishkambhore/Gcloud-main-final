import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Sprout, ArrowRight, ArrowLeft, Check } from 'lucide-react';

const Register = () => {
  const { register: signup } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      mobile: '',
      email: '',
      password: '',
      state: 'Maharashtra',
      district: '',
      village: '',
      preferredLanguage: 'en',
      farmSize: '',
      primaryCrop: 'Sugarcane',
    }
  });

  const nextStep = async () => {
    // Validate current fields before advancing
    const fieldsToValidate = step === 1 
      ? ['name', 'mobile', 'email', 'password'] 
      : ['state', 'district', 'village', 'farmSize', 'primaryCrop'];
      
    const isValid = await trigger(fieldsToValidate);
    if (isValid) {
      setStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    setStep(prev => prev - 1);
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setErrorMsg('');
    const result = await signup({
      ...data,
      farmSize: Number(data.farmSize)
    });
    setIsSubmitting(false);

    if (result.success) {
      navigate('/');
    } else {
      setErrorMsg(result.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#f2faf5] via-[#e6f4ed] to-[#d4eedf] dark:from-[#021b0e] dark:via-[#052b17] dark:to-[#083c21] transition-colors duration-300">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg p-8 glass-card border border-primary-500/20 bg-white/60 dark:bg-[#07190f]/75 shadow-2xl relative"
      >
        {/* Branding header */}
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-primary-500/20 mb-2">
            <Sprout className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-xl font-bold text-primary-700 dark:text-primary-400">Create Farmer Account</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Register to access AI disease detection and weather advisor</p>
        </div>

        {/* Step Indicator Progress Bar */}
        <div className="flex justify-between items-center mb-6 max-w-xs mx-auto text-xs">
          <div className="flex items-center space-x-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold ${step >= 1 ? 'bg-primary-600 text-white' : 'bg-gray-200 dark:bg-gray-800'}`}>1</span>
            <span className={step >= 1 ? 'text-primary-700 dark:text-primary-400 font-semibold' : 'text-gray-400'}>Credentials</span>
          </div>
          <div className="flex-1 h-0.5 bg-gray-200 dark:bg-gray-800 mx-3"></div>
          <div className="flex items-center space-x-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold ${step >= 2 ? 'bg-primary-600 text-white' : 'bg-gray-200 dark:bg-gray-800'}`}>2</span>
            <span className={step >= 2 ? 'text-primary-700 dark:text-primary-400 font-semibold' : 'text-gray-400'}>Farm details</span>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 text-xs rounded-xl">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {/* Full name */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Full Name</label>
                  <input
                    type="text"
                    placeholder="Enter full name"
                    className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                    {...register('name', { required: 'Name is required' })}
                  />
                  {errors.name && <span className="text-[10px] text-red-500">{errors.name.message}</span>}
                </div>

                {/* Mobile number */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Mobile Number</label>
                  <input
                    type="tel"
                    placeholder="Enter 10-digit mobile number"
                    className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                    {...register('mobile', {
                      required: 'Mobile is required',
                      pattern: { value: /^[6-9]\d{9}$/, message: 'Invalid 10-digit mobile number' },
                    })}
                  />
                  {errors.mobile && <span className="text-[10px] text-red-500">{errors.mobile.message}</span>}
                </div>

                {/* Email */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Email Address</label>
                  <input
                    type="email"
                    placeholder="Enter email address"
                    className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: { value: /^\S+@\S+$/, message: 'Invalid email address' },
                    })}
                  />
                  {errors.email && <span className="text-[10px] text-red-500">{errors.email.message}</span>}
                </div>

                {/* Password */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Password</label>
                  <input
                    type="password"
                    placeholder="Create password (min 6 characters)"
                    className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 6, message: 'Password must be at least 6 characters' },
                    })}
                  />
                  {errors.password && <span className="text-[10px] text-red-500">{errors.password.message}</span>}
                </div>

                {/* Next button */}
                <button
                  type="button"
                  onClick={nextStep}
                  className="w-full mt-4 py-2 bg-primary-600 text-white text-sm font-semibold rounded-xl hover:bg-primary-700 flex items-center justify-center space-x-2 transition-colors"
                >
                  <span>Next Step</span>
                  <ArrowRight className="w-4.5 h-4.5" />
                </button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {/* Location fields row */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">State</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 bg-[#dcfce7]/20 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm outline-none text-gray-700 dark:text-gray-300 cursor-not-allowed"
                      {...register('state')}
                      readOnly
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">District</label>
                    <input
                      type="text"
                      placeholder="e.g. Pune"
                      className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                      {...register('district', { required: 'District is required' })}
                    />
                    {errors.district && <span className="text-[10px] text-red-500">{errors.district.message}</span>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Village</label>
                    <input
                      type="text"
                      placeholder="e.g. Manchar"
                      className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                      {...register('village', { required: 'Village is required' })}
                    />
                    {errors.village && <span className="text-[10px] text-red-500">{errors.village.message}</span>}
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Language</label>
                    <select
                      className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100 cursor-pointer"
                      {...register('preferredLanguage')}
                    >
                      <option value="en" className="dark:bg-black">English</option>
                      <option value="hi" className="dark:bg-black">हिंदी (Hindi)</option>
                      <option value="mr" className="dark:bg-black">मराठी (Marathi)</option>
                    </select>
                  </div>
                </div>

                {/* Farm size and primary crop */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Farm Size (Acres)</label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="e.g. 5"
                      className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                      {...register('farmSize', {
                        required: 'Farm size is required',
                        min: { value: 0.1, message: 'Must be greater than 0' }
                      })}
                    />
                    {errors.farmSize && <span className="text-[10px] text-red-500">{errors.farmSize.message}</span>}
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Primary Crop</label>
                    <select
                      className="w-full px-3 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100 cursor-pointer"
                      {...register('primaryCrop')}
                    >
                      <option value="Sugarcane" className="dark:bg-black">Sugarcane</option>
                      <option value="Tomato" className="dark:bg-black">Tomato</option>
                      <option value="Wheat" className="dark:bg-black">Wheat</option>
                      <option value="Cotton" className="dark:bg-black">Cotton</option>
                      <option value="Rice" className="dark:bg-black">Rice</option>
                    </select>
                  </div>
                </div>

                {/* Navigation actions row */}
                <div className="flex space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={prevStep}
                    className="flex-1 py-2 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm font-semibold rounded-xl hover:bg-gray-300 dark:hover:bg-gray-700 flex items-center justify-center space-x-2 transition-colors"
                  >
                    <ArrowLeft className="w-4.5 h-4.5" />
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 py-2 bg-gradient-to-r from-primary-600 to-emerald-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <>
                        <Check className="w-4.5 h-4.5" />
                        <span>Register</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>

        <p className="mt-6 text-center text-xs text-gray-500 dark:text-gray-400">
          Already registered?{' '}
          <Link to="/login" className="text-primary-600 dark:text-primary-400 hover:underline font-bold">
            Sign In Here
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
