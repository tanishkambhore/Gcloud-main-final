import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import {
  Menu,
  Bell,
  Globe,
  MapPin,
  CheckCircle,
  AlertTriangle,
  Info
} from 'lucide-react';

const Header = ({ onMenuToggle }) => {
  const { user, updateProfile } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000); // refresh every minute
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await API.get('/admin/notifications');
      setNotifications(res.data);
      setUnreadCount(res.data.filter(n => !n.read).length);
    } catch (err) {
      console.warn('Could not fetch notifications:', err.message);
    }
  };

  const handleMarkAsRead = async () => {
    try {
      await API.put('/admin/notifications/read');
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleLangChange = async (lang) => {
    if (user) {
      await updateProfile({ preferredLanguage: lang });
    }
  };

  const getNotifIcon = (type) => {
    switch (type) {
      case 'weather':
        return <AlertTriangle className="w-4 h-4 text-orange-500" />;
      case 'disease':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'price':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'scheme':
        return <Info className="w-4 h-4 text-blue-500" />;
      default:
        return <Info className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <header className="fixed top-0 right-0 left-0 md:left-64 z-30 h-16 bg-white/60 dark:bg-[#06150c]/80 backdrop-blur-md border-b border-primary-500/10 px-4 flex items-center justify-between">
      {/* Sidebar Toggle & Location */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onMenuToggle}
          className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-primary-500/10 md:hidden"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="flex items-center space-x-1 text-sm bg-primary-100/50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-400 px-3 py-1.5 rounded-full border border-primary-500/10">
          <MapPin className="w-4 h-4" />
          <span className="font-semibold text-xs md:text-sm">
            {user ? `${user.village}, ${user.district}` : 'Locating...'}
          </span>
        </div>
      </div>

      {/* Language, Notifications, Actions */}
      <div className="flex items-center space-x-4">
        {/* Language selector */}
        <div className="flex items-center space-x-1.5 text-sm bg-white/20 dark:bg-white/5 border border-primary-500/10 rounded-lg p-1">
          <Globe className="w-4 h-4 text-primary-600 dark:text-primary-400 ml-1" />
          <select
            value={user?.preferredLanguage || 'en'}
            onChange={(e) => handleLangChange(e.target.value)}
            className="bg-transparent text-xs text-gray-700 dark:text-gray-300 focus:outline-none cursor-pointer pr-1"
          >
            <option value="en" className="dark:bg-black">English</option>
            <option value="hi" className="dark:bg-black">हिंदी (Hindi)</option>
            <option value="mr" className="dark:bg-black">मराठी (Marathi)</option>
          </select>
        </div>

        {/* Notifications Bell Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifDropdown(!showNotifDropdown);
              if (unreadCount > 0) handleMarkAsRead();
            }}
            className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-primary-500/10 relative"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4.5 h-4.5 bg-red-500 text-white text-[8px] font-bold rounded-full flex items-center justify-center border-2 border-white dark:border-black animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifDropdown && (
            <div className="absolute right-0 mt-2 w-80 glass-card bg-white dark:bg-[#07190f] border border-primary-500/20 max-h-96 overflow-y-auto z-50">
              <div className="p-3 border-b border-primary-500/10 flex justify-between items-center bg-primary-50/20 dark:bg-primary-950/20">
                <span className="font-bold text-sm text-gray-800 dark:text-gray-200">Alert Center</span>
                {unreadCount > 0 && (
                  <span className="text-[10px] text-primary-600 dark:text-primary-400 font-semibold">Marked read</span>
                )}
              </div>

              <div className="divide-y divide-primary-500/10">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-gray-400">
                    No active notifications.
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif._id || notif.id}
                      className={`p-3 text-xs transition-colors hover:bg-primary-500/5 ${
                        !notif.read ? 'bg-primary-500/5 font-semibold' : ''
                      }`}
                    >
                      <div className="flex items-center space-x-1.5 mb-1">
                        {getNotifIcon(notif.type)}
                        <span className="capitalize text-[10px] text-gray-500 dark:text-gray-400">
                          {notif.type} • {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <h4 className="text-gray-800 dark:text-gray-200 font-semibold mb-0.5">{notif.title}</h4>
                      <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{notif.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
