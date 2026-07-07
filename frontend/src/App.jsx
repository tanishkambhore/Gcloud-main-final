import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute, AdminRoute } from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

// Dashboard Pages
import FarmerDashboard from './pages/FarmerDashboard';
import DiseaseScan from './pages/DiseaseScan';
import WeatherAdvisory from './pages/WeatherAdvisory';
import SmartIrrigation from './pages/SmartIrrigation';
import MarketForecasting from './pages/MarketForecasting';
import SoilHealth from './pages/SoilHealth';
import ChatbotAdvisor from './pages/ChatbotAdvisor';
import MandiMaps from './pages/MandiMaps';
import FarmerProfile from './pages/FarmerProfile';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            {/* Public Authentication routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Protected Farmer Dashboard routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/" element={<FarmerDashboard />} />
                <Route path="/disease" element={<DiseaseScan />} />
                <Route path="/weather" element={<WeatherAdvisory />} />
                <Route path="/irrigation" element={<SmartIrrigation />} />
                <Route path="/market" element={<MarketForecasting />} />
                <Route path="/soil" element={<SoilHealth />} />
                <Route path="/chat" element={<ChatbotAdvisor />} />
                <Route path="/map" element={<MandiMaps />} />
                <Route path="/profile" element={<FarmerProfile />} />
                
                {/* Admin specific guarded routes */}
                <Route element={<AdminRoute />}>
                  <Route path="/admin" element={<AdminDashboard />} />
                </Route>
              </Route>
            </Route>

            {/* Fallback route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
