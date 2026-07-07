const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('../models/User');
const localDb = require('../utils/localStorageHelper');

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      name: user.name,
      mobile: user.mobile,
      role: user.role,
      state: user.state,
      district: user.district,
      village: user.village,
      preferredLanguage: user.preferredLanguage,
      primaryCrop: user.primaryCrop,
      farmSize: user.farmSize,
    },
    process.env.JWT_SECRET || 'supersecretkeyagriai123!',
    { expiresIn: '15m' }
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET || 'refreshsupersecretkeyagriai456!',
    { expiresIn: '7d' }
  );
};

// @desc    Register a new farmer
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  const { name, mobile, email, password, state, district, village, preferredLanguage, farmSize, primaryCrop } = req.body;

  try {
    const isMongoConnected = mongoose.connection.readyState === 1;

    if (isMongoConnected) {
      const userExists = await User.findOne({ $or: [{ email }, { mobile }] });
      if (userExists) {
        return res.status(400).json({ message: 'User already exists with this email or mobile' });
      }

      const user = await User.create({
        name,
        mobile,
        email,
        password,
        state,
        district,
        village,
        preferredLanguage,
        farmSize,
        primaryCrop,
      });

      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user);

      user.refreshToken = refreshToken;
      await user.save();

      res.status(201).json({
        accessToken,
        refreshToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          mobile: user.mobile,
          role: user.role,
          state: user.state,
          district: user.district,
          village: user.village,
          preferredLanguage: user.preferredLanguage,
          farmSize: user.farmSize,
          primaryCrop: user.primaryCrop,
        },
      });
    } else {
      // Local fallback database
      const users = localDb.readData('users');
      const userExists = users.find((u) => u.email === email || u.mobile === mobile);
      if (userExists) {
        return res.status(400).json({ message: 'User already exists with this email or mobile' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = {
        name,
        mobile,
        email,
        password: hashedPassword,
        state,
        district,
        village,
        preferredLanguage: preferredLanguage || 'en',
        farmSize: Number(farmSize),
        primaryCrop,
        role: 'farmer',
      };

      const savedUser = localDb.saveItem('users', newUser);
      const accessToken = generateAccessToken(savedUser);
      const refreshToken = generateRefreshToken(savedUser);

      savedUser.refreshToken = refreshToken;
      localDb.saveItem('users', savedUser);

      res.status(201).json({
        accessToken,
        refreshToken,
        user: {
          id: savedUser._id,
          name: savedUser.name,
          email: savedUser.email,
          mobile: savedUser.mobile,
          role: savedUser.role,
          state: savedUser.state,
          district: savedUser.district,
          village: savedUser.village,
          preferredLanguage: savedUser.preferredLanguage,
          farmSize: savedUser.farmSize,
          primaryCrop: savedUser.primaryCrop,
        },
      });
    }
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const isMongoConnected = mongoose.connection.readyState === 1;
    let user;

    if (isMongoConnected) {
      user = await User.findOne({ email });
      if (!user) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user);

      user.refreshToken = refreshToken;
      await user.save();

      res.json({
        accessToken,
        refreshToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          mobile: user.mobile,
          role: user.role,
          state: user.state,
          district: user.district,
          village: user.village,
          preferredLanguage: user.preferredLanguage,
          farmSize: user.farmSize,
          primaryCrop: user.primaryCrop,
        },
      });
    } else {
      // Local fallback database
      const users = localDb.readData('users');
      user = users.find((u) => u.email === email);
      if (!user) {
        // Create an automatic demo user on login if DB is offline to make testing flawless!
        if (email === 'farmer@demo.com' && password === 'password') {
          const hashedPassword = await bcrypt.hash('password', 10);
          user = {
            name: 'Ramesh Patel',
            mobile: '9876543210',
            email: 'farmer@demo.com',
            password: hashedPassword,
            state: 'Maharashtra',
            district: 'Pune',
            village: 'Manchar',
            preferredLanguage: 'mr',
            farmSize: 5,
            primaryCrop: 'Sugarcane',
            role: 'farmer',
          };
          user = localDb.saveItem('users', user);
        } else {
          return res.status(401).json({ message: 'Invalid email or password' });
        }
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user);

      user.refreshToken = refreshToken;
      localDb.saveItem('users', user);

      res.json({
        accessToken,
        refreshToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          mobile: user.mobile,
          role: user.role,
          state: user.state,
          district: user.district,
          village: user.village,
          preferredLanguage: user.preferredLanguage,
          farmSize: user.farmSize,
          primaryCrop: user.primaryCrop,
        },
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};

// @desc    Refresh token
// @route   POST /api/auth/refresh
// @access  Public
exports.refreshToken = async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ message: 'Refresh token is required' });
  }

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'refreshsupersecretkeyagriai456!');
    const isMongoConnected = mongoose.connection.readyState === 1;
    let user;

    if (isMongoConnected) {
      user = await User.findById(decoded.id);
      if (!user || user.refreshToken !== refreshToken) {
        return res.status(401).json({ message: 'Invalid refresh token' });
      }
    } else {
      user = localDb.getById('users', decoded.id);
      if (!user || user.refreshToken !== refreshToken) {
        return res.status(401).json({ message: 'Invalid refresh token' });
      }
    }

    const newAccessToken = generateAccessToken(user);
    res.json({ accessToken: newAccessToken });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(401).json({ message: 'Invalid refresh token' });
  }
};

// @desc    Logout
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res) => {
  try {
    const isMongoConnected = mongoose.connection.readyState === 1;
    if (isMongoConnected) {
      const user = await User.findById(req.user._id);
      if (user) {
        user.refreshToken = '';
        await user.save();
      }
    } else {
      const user = localDb.getById('users', req.user._id);
      if (user) {
        user.refreshToken = '';
        localDb.saveItem('users', user);
      }
    }
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Server error during logout' });
  }
};

// @desc    Update farmer profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res) => {
  const { name, preferredLanguage, farmSize, primaryCrop, state, district, village } = req.body;

  try {
    const isMongoConnected = mongoose.connection.readyState === 1;
    let updatedUser;

    if (isMongoConnected) {
      const user = await User.findById(req.user._id);
      if (!user) return res.status(404).json({ message: 'User not found' });

      user.name = name || user.name;
      user.preferredLanguage = preferredLanguage || user.preferredLanguage;
      user.farmSize = farmSize !== undefined ? farmSize : user.farmSize;
      user.primaryCrop = primaryCrop || user.primaryCrop;
      user.state = state || user.state;
      user.district = district || user.district;
      user.village = village || user.village;

      await user.save();
      updatedUser = user;
    } else {
      const user = localDb.getById('users', req.user._id);
      if (!user) return res.status(404).json({ message: 'User not found' });

      user.name = name || user.name;
      user.preferredLanguage = preferredLanguage || user.preferredLanguage;
      user.farmSize = farmSize !== undefined ? Number(farmSize) : user.farmSize;
      user.primaryCrop = primaryCrop || user.primaryCrop;
      user.state = state || user.state;
      user.district = district || user.district;
      user.village = village || user.village;

      localDb.saveItem('users', user);
      updatedUser = user;
    }

    const accessToken = generateAccessToken(updatedUser);

    res.json({
      message: 'Profile updated successfully',
      accessToken,
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        mobile: updatedUser.mobile,
        role: updatedUser.role,
        state: updatedUser.state,
        district: updatedUser.district,
        village: updatedUser.village,
        preferredLanguage: updatedUser.preferredLanguage,
        farmSize: updatedUser.farmSize,
        primaryCrop: updatedUser.primaryCrop,
      },
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error during profile update' });
  }
};

// @desc    Change password
// @route   PUT /api/auth/password
// @access  Private
exports.changePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  try {
    const isMongoConnected = mongoose.connection.readyState === 1;

    if (isMongoConnected) {
      const user = await User.findById(req.user._id);
      if (!user) return res.status(404).json({ message: 'User not found' });

      const isMatch = await user.comparePassword(oldPassword);
      if (!isMatch) {
        return res.status(400).json({ message: 'Incorrect old password' });
      }

      user.password = newPassword; // Mongoose middleware will hash this automatically
      await user.save();
    } else {
      const user = localDb.getById('users', req.user._id);
      if (!user) return res.status(404).json({ message: 'User not found' });

      const isMatch = await bcrypt.compare(oldPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Incorrect old password' });
      }

      user.password = await bcrypt.hash(newPassword, 10);
      localDb.saveItem('users', user);
    }

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: 'Server error during password update' });
  }
};
