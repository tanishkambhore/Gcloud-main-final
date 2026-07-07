import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Sprout, Mail, Lock, Eye, EyeOff, CheckCircle } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: 'farmer@demo.com',
      password: 'password',
      rememberMe: true
    }
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setErrorMsg('');
    const result = await login(data.email, data.password, data.rememberMe);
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
        className="w-full max-w-md p-8 glass-card border border-primary-500/20 bg-white/60 dark:bg-[#07190f]/75 shadow-2xl relative overflow-hidden"
      >
        {/* Decorative background glows */}
        <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full bg-primary-400/20 dark:bg-primary-500/10 blur-3xl"></div>
        <div className="absolute -bottom-24 -right-24 w-48 h-48 rounded-full bg-emerald-400/20 dark:bg-emerald-500/10 blur-3xl"></div>

        {/* Brand Logo Header */}
        <div className="flex flex-col items-center mb-8 relative">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-primary-500/20 mb-3">
            <Sprout className="w-7 h-7 text-white animate-bounce" />
          </div>
          <h2 className="text-2xl font-bold text-primary-700 dark:text-primary-400">Welcome to AgriAI</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Smart Farming Assistant • Portal Access</p>
        </div>

        {/* Error Alert Box */}
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 text-xs rounded-xl flex items-center"
          >
            <span>{errorMsg}</span>
          </motion.div>
        )}

        {/* Demo Account Indicator Info */}
        <div className="mb-6 p-3 bg-primary-500/10 border border-primary-500/20 text-primary-800 dark:text-primary-300 text-xs rounded-xl leading-relaxed">
          <p className="font-semibold flex items-center"><CheckCircle className="w-3.5 h-3.5 mr-1 text-primary-500" /> Quick Testing Credentials:</p>
          <p className="mt-1">Email: <span className="font-bold">farmer@demo.com</span> | Password: <span className="font-bold">password</span></p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 relative">
          {/* Email field */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
              <input
                type="email"
                placeholder="Enter email address"
                className="w-full pl-10 pr-4 py-2.5 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' },
                })}
              />
            </div>
            {errors.email && <span className="text-[10px] text-red-500">{errors.email.message}</span>}
          </div>

          {/* Password field */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter account password"
                className="w-full pl-10 pr-10 py-2.5 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                {...register('password', { required: 'Password is required' })}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
              >
                {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
            {errors.password && <span className="text-[10px] text-red-500">{errors.password.message}</span>}
          </div>

          {/* Remember me & Forgot Password */}
          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 cursor-pointer">
              <input
                type="checkbox"
                className="rounded border-primary-500/30 text-primary-600 focus:ring-primary-500 bg-transparent"
                {...register('rememberMe')}
              />
              <span>Remember me</span>
            </label>
            <Link to="/forgot-password" className="text-primary-600 dark:text-primary-400 hover:underline">
              Forgot Password?
            </Link>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 bg-gradient-to-r from-primary-600 to-emerald-500 text-white font-semibold text-sm rounded-xl hover:shadow-lg hover:shadow-primary-500/20 active:scale-95 transition-all outline-none duration-150 flex items-center justify-center space-x-2 glow-btn disabled:opacity-50"
          >
            {isSubmitting ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <span>Farmer Log In</span>
            )}
          </button>
        </form>

        {/* Link to Register */}
        <p className="mt-8 text-center text-xs text-gray-500 dark:text-gray-400">
          New to AgriAI?{' '}
          <Link to="/register" className="text-primary-600 dark:text-primary-400 hover:underline font-bold">
            Create Farmer Account
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
