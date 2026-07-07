import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load user on startup
    const savedUser = localStorage.getItem('agriai-user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);

    // Listen for global logout events (triggered by 401 interceptor failures)
    const handleLogoutEvent = () => {
      setUser(null);
    };

    window.addEventListener('auth-logout', handleLogoutEvent);
    return () => {
      window.removeEventListener('auth-logout', handleLogoutEvent);
    };
  }, []);

  const login = async (email, password, rememberMe = false) => {
    setLoading(true);
    try {
      const response = await API.post('/auth/login', { email, password });
      const { accessToken, refreshToken, user: userData } = response.data;

      localStorage.setItem('agriai-token', accessToken);
      localStorage.setItem('agriai-refresh-token', refreshToken);
      localStorage.setItem('agriai-user', JSON.stringify(userData));
      setUser(userData);
      
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed. Please check credentials.'
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (formData) => {
    setLoading(true);
    try {
      const response = await API.post('/auth/register', formData);
      const { accessToken, refreshToken, user: userData } = response.data;

      localStorage.setItem('agriai-token', accessToken);
      localStorage.setItem('agriai-refresh-token', refreshToken);
      localStorage.setItem('agriai-user', JSON.stringify(userData));
      setUser(userData);

      return { success: true };
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed.'
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await API.post('/auth/logout');
    } catch (error) {
      console.warn('Backend logout call skipped or failed:', error.message);
    } finally {
      localStorage.removeItem('agriai-token');
      localStorage.removeItem('agriai-refresh-token');
      localStorage.removeItem('agriai-user');
      setUser(null);
      setLoading(false);
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const response = await API.put('/auth/profile', profileData);
      const { user: updatedUser, accessToken } = response.data;

      if (accessToken) {
        localStorage.setItem('agriai-token', accessToken);
      }
      localStorage.setItem('agriai-user', JSON.stringify(updatedUser));
      setUser(updatedUser);

      return { success: true, message: response.data.message };
    } catch (error) {
      console.error('Profile update error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update profile.'
      };
    }
  };

  const changePassword = async (passwordData) => {
    try {
      const response = await API.put('/auth/password', passwordData);
      return { success: true, message: response.data.message };
    } catch (error) {
      console.error('Change password error:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to change password.'
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
