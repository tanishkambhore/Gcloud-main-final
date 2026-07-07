const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretkeyagriai123!');
    
    let user;
    if (mongoose.connection.readyState === 1) {
      user = await User.findById(decoded.id).select('-password');
    }
    
    // Offline simulation mode
    if (!user && process.env.USE_LOCAL_STORAGE === 'true') {
      user = {
        _id: decoded.id,
        name: decoded.name || 'Farmer Demo',
        email: decoded.email || 'farmer@demo.com',
        mobile: decoded.mobile || '9999999999',
        role: decoded.role || 'farmer',
        state: decoded.state || 'Maharashtra',
        district: decoded.district || 'Pune',
        village: decoded.village || 'Manchar',
        preferredLanguage: decoded.preferredLanguage || 'mr',
        primaryCrop: decoded.primaryCrop || 'Sugarcane',
        farmSize: decoded.farmSize || 5
      };
    }

    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth verification error:', error.message);
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as an admin' });
  }
};

module.exports = { protect, admin };
