import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  LayoutDashboard,
  ScanEye,
  CloudSun,
  Droplet,
  TrendingUp,
  Sprout,
  MessageSquare,
  MapPin,
  User,
  Settings,
  LogOut,
  Sun,
  Moon,
  Leaf
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Disease Scan', path: '/disease', icon: ScanEye },
    { name: 'Weather Advisory', path: '/weather', icon: CloudSun },
    { name: 'Smart Irrigation', path: '/irrigation', icon: Droplet },
    { name: 'Mandi prices', path: '/market', icon: TrendingUp },
    { name: 'Soil health', path: '/soil', icon: Sprout },
    { name: 'Chatbot advisor', path: '/chat', icon: MessageSquare },
    { name: 'Mandi Maps', path: '/map', icon: MapPin },
    { name: 'Farmer Profile', path: '/profile', icon: User },
  ];

  if (user?.role === 'admin') {
    navItems.push({ name: 'Admin Control', path: '/admin', icon: Settings });
  }

  const activeStyle = 'bg-primary-600/20 border-l-4 border-primary-500 text-primary-600 dark:text-primary-400 font-semibold';
  const inactiveStyle = 'text-gray-600 dark:text-gray-400 hover:bg-primary-500/10 hover:text-primary-600 dark:hover:text-primary-400 border-l-4 border-transparent';

  return (
    <aside
      className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-white/70 dark:bg-[#08180e]/85 backdrop-blur-md border-r border-primary-500/20 flex flex-col justify-between p-4 transition-transform duration-300 md:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div>
        {/* Branding Title */}
        <div className="flex items-center space-x-2 px-3 py-4 border-b border-primary-500/10 mb-6">
          <Leaf className="w-8 h-8 text-primary-500 animate-pulse" />
          <div>
            <h1 className="text-xl font-bold text-primary-700 dark:text-primary-400 leading-none">AgriAI</h1>
            <span className="text-[10px] text-gray-500 dark:text-gray-400">Smart Farming Assistant</span>
          </div>
        </div>

        {/* User Card */}
        <div className="px-3 py-2 glass-card border border-primary-500/10 mb-6 flex items-center space-x-3 bg-primary-50/30 dark:bg-[#0c2214]/50">
          <div className="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold text-lg uppercase shadow-sm">
            {user?.name?.charAt(0) || 'F'}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-sm font-semibold truncate text-gray-800 dark:text-gray-100">{user?.name || 'Farmer'}</h4>
            <p className="text-[10px] text-gray-500 dark:text-gray-400 capitalize truncate">{user?.role} • {user?.primaryCrop}</p>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="space-y-1 overflow-y-auto max-h-[55vh] pr-1">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={toggleSidebar}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-3 rounded-lg text-sm transition-all duration-200 ${
                  isActive ? activeStyle : inactiveStyle
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Footer Settings & Theme Switch */}
      <div className="space-y-3 pt-4 border-t border-primary-500/10">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-between px-3 py-2.5 text-sm text-gray-600 dark:text-gray-400 hover:bg-primary-500/10 hover:text-primary-600 rounded-lg transition-colors"
        >
          <div className="flex items-center space-x-3">
            {theme === 'dark' ? <Sun className="w-5 h-5 text-yellow-500" /> : <Moon className="w-5 h-5 text-indigo-500" />}
            <span>{theme === 'dark' ? 'Light Theme' : 'Dark Theme'}</span>
          </div>
          <span className="text-[10px] bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300 px-2 py-0.5 rounded-full uppercase font-bold">
            {theme}
          </span>
        </button>

        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-3 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
