import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sprout, Mail, ArrowLeft, Send } from 'lucide-react';

const ForgotPassword = () => {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    // Simulate sending email verification link
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsSubmitting(false);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#f2faf5] via-[#e6f4ed] to-[#d4eedf] dark:from-[#021b0e] dark:via-[#052b17] dark:to-[#083c21] transition-colors duration-300">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md p-8 glass-card border border-primary-500/20 bg-white/60 dark:bg-[#07190f]/75 shadow-2xl relative"
      >
        <div className="flex flex-col items-center mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-primary-500/20 mb-2">
            <Sprout className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-xl font-bold text-primary-700 dark:text-primary-400">Recover Password</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">We will send a reset password verification link</p>
        </div>

        {submitted ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center space-y-4"
          >
            <div className="p-4 bg-primary-500/10 border border-primary-500/20 text-primary-800 dark:text-primary-300 text-xs rounded-xl">
              Verification email sent! Please check your inbox for resetting guidelines.
            </div>
            <Link
              to="/login"
              className="inline-flex items-center space-x-2 text-xs font-bold text-primary-600 hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Login</span>
            </Link>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
                <input
                  type="email"
                  placeholder="Enter registered email"
                  className="w-full pl-10 pr-4 py-2 bg-white/50 dark:bg-black/30 border border-primary-500/25 dark:border-primary-500/15 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500 outline-none text-gray-800 dark:text-gray-100"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+$/, message: 'Invalid email address' },
                  })}
                />
              </div>
              {errors.email && <span className="text-[10px] text-red-500">{errors.email.message}</span>}
            </div>

            <div className="flex space-x-3 pt-2">
              <Link
                to="/login"
                className="flex-1 py-2 bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm font-semibold rounded-xl hover:bg-gray-300 dark:hover:bg-gray-700 flex items-center justify-center space-x-2 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Cancel</span>
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-2 bg-gradient-to-r from-primary-600 to-emerald-500 text-white text-sm font-semibold rounded-xl hover:shadow-lg flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Link</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
};

export default ForgotPassword;
