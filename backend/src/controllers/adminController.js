const User = require('../models/User');
const DiseaseReport = require('../models/DiseaseReport');
const SoilReport = require('../models/SoilReport');
const Notification = require('../models/Notification');
const localDb = require('../utils/localStorageHelper');
const mongoose = require('mongoose');

// Mock starting government schemes
const MOCK_SCHEMES = [
  {
    _id: 'scheme_1',
    title: 'PM Kisan Samman Nidhi',
    description: 'Income support of ₹6,000 per year in three equal installments to all landholding farmer families.',
    eligibility: 'All small and marginal farmers having cultivable landholding in their names.',
    link: 'https://pmkisan.gov.in/',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'scheme_2',
    title: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    description: 'Crop insurance scheme offering financial support to farmers suffering crop loss/damage arising out of natural calamities.',
    eligibility: 'All farmers growing notified crops in notified areas, including sharecroppers and tenant farmers.',
    link: 'https://pmfby.gov.in/',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'scheme_3',
    title: 'Soil Health Card Scheme',
    description: 'Provides Soil Health Cards to all farmers carrying crop-wise recommendations of nutrients and fertilizers.',
    eligibility: 'All farmers in India are eligible to receive a soil health card from local testing offices.',
    link: 'https://soilhealth.dac.gov.in/',
    createdAt: new Date().toISOString()
  }
];

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    let farmersCount = 0;
    let reportsCount = 0;
    let soilCount = 0;
    let notificationCount = 0;

    if (isMongoConnected) {
      farmersCount = await User.countDocuments({ role: 'farmer' });
      reportsCount = await DiseaseReport.countDocuments();
      soilCount = await SoilReport.countDocuments();
      notificationCount = await Notification.countDocuments();
    } else {
      farmersCount = localDb.readData('users').filter(u => u.role === 'farmer').length;
      reportsCount = localDb.readData('disease_reports').length;
      soilCount = localDb.readData('soil_reports').length;
      notificationCount = localDb.readData('notifications').length;
    }

    // Analytics: monthly trends mock
    const monthlyDiseaseTrends = [
      { month: 'Jan', scans: 12 },
      { month: 'Feb', scans: 18 },
      { month: 'Mar', scans: 15 },
      { month: 'Apr', scans: 25 },
      { month: 'May', scans: 34 },
      { month: 'Jun', scans: reportsCount + 10 }
    ];

    const cropDistributions = [
      { name: 'Sugarcane', value: 40 },
      { name: 'Wheat', value: 25 },
      { name: 'Tomato', value: 15 },
      { name: 'Cotton', value: 12 },
      { name: 'Rice', value: 8 }
    ];

    res.json({
      stats: {
        totalFarmers: farmersCount,
        totalDiseaseScans: reportsCount,
        totalSoilReports: soilCount,
        totalAlertsSent: notificationCount
      },
      analytics: {
        monthlyDiseaseTrends,
        cropDistributions
      }
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ message: 'Server error retrieving dashboard stats' });
  }
};

// @desc    Get all farmers list
// @route   GET /api/admin/farmers
// @access  Private/Admin
exports.getAllFarmers = async (req, res) => {
  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    let farmers;
    if (isMongoConnected) {
      farmers = await User.find({ role: 'farmer' }).select('-password').sort({ createdAt: -1 });
    } else {
      farmers = localDb.readData('users').filter(u => u.role === 'farmer');
    }
    res.json(farmers);
  } catch (error) {
    console.error('Get farmers list error:', error);
    res.status(500).json({ message: 'Server error retrieving farmers directory' });
  }
};

// @desc    Delete a farmer profile
// @route   DELETE /api/admin/farmer/:id
// @access  Private/Admin
exports.deleteFarmer = async (req, res) => {
  const { id } = req.params;
  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    if (isMongoConnected) {
      await User.findByIdAndDelete(id);
      // Clean up user data
      await DiseaseReport.deleteMany({ userId: id });
      await SoilReport.deleteMany({ userId: id });
    } else {
      const users = localDb.readData('users');
      const filtered = users.filter(u => u._id !== id);
      localDb.writeData('users', filtered);

      // Clean local reports
      const reports = localDb.readData('disease_reports').filter(r => r.userId !== id);
      localDb.writeData('disease_reports', reports);
      const soil = localDb.readData('soil_reports').filter(s => s.userId !== id);
      localDb.writeData('soil_reports', soil);
    }
    res.json({ message: 'Farmer and all related diagnostics deleted successfully' });
  } catch (error) {
    console.error('Delete farmer error:', error);
    res.status(500).json({ message: 'Server error deleting farmer' });
  }
};

// @desc    Get all disease reports (global list)
// @route   GET /api/admin/disease-reports
// @access  Private/Admin
exports.getAllDiseaseReports = async (req, res) => {
  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    let reports;
    if (isMongoConnected) {
      reports = await DiseaseReport.find().populate('userId', 'name email mobile').sort({ createdAt: -1 });
    } else {
      const allReports = localDb.readData('disease_reports');
      const users = localDb.readData('users');
      reports = allReports.map(r => {
        const u = users.find(x => x._id === r.userId);
        return {
          ...r,
          userId: u ? { name: u.name, email: u.email, mobile: u.mobile } : { name: 'Unknown', email: '', mobile: '' }
        };
      }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    res.json(reports);
  } catch (error) {
    console.error('Get all scans error:', error);
    res.status(500).json({ message: 'Server error retrieving disease database' });
  }
};

// @desc    Get all government schemes
// @route   GET /api/admin/schemes
// @access  Public
exports.getSchemes = async (req, res) => {
  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    let schemes = localDb.readData('schemes');
    if (schemes.length === 0) {
      schemes = MOCK_SCHEMES;
      localDb.writeData('schemes', schemes);
    }
    res.json(schemes);
  } catch (error) {
    console.error('Get schemes error:', error);
    res.status(500).json({ message: 'Server error retrieving schemes' });
  }
};

// @desc    Add a government scheme
// @route   POST /api/admin/scheme
// @access  Private/Admin
exports.addScheme = async (req, res) => {
  const { title, description, eligibility, link } = req.body;

  if (!title || !description || !eligibility) {
    return res.status(400).json({ message: 'Title, description, and eligibility are required fields' });
  }

  try {
    const newScheme = {
      title,
      description,
      eligibility,
      link: link || '#'
    };

    const saved = localDb.saveItem('schemes', newScheme);
    res.status(201).json(saved);
  } catch (error) {
    console.error('Add scheme error:', error);
    res.status(500).json({ message: 'Server error adding scheme' });
  }
};

// @desc    Delete a government scheme
// @route   DELETE /api/admin/scheme/:id
// @access  Private/Admin
exports.deleteScheme = async (req, res) => {
  const { id } = req.params;

  try {
    const schemes = localDb.readData('schemes');
    const filtered = schemes.filter(s => s._id !== id && s.id !== id);
    localDb.writeData('schemes', filtered);
    res.json({ message: 'Scheme removed successfully' });
  } catch (error) {
    console.error('Delete scheme error:', error);
    res.status(500).json({ message: 'Server error deleting scheme' });
  }
};

// @desc    Send broadcast or targeted notification
// @route   POST /api/admin/notification
// @access  Private/Admin
exports.sendNotification = async (req, res) => {
  const { userId, title, message, type } = req.body;

  if (!title || !message) {
    return res.status(400).json({ message: 'Title and message are required' });
  }

  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    let savedNotification;

    if (isMongoConnected) {
      savedNotification = await Notification.create({
        userId: userId ? new mongoose.Types.ObjectId(userId) : null,
        title,
        message,
        type: type || 'system'
      });
    } else {
      const notification = {
        userId: userId ? userId.toString() : null,
        title,
        message,
        type: type || 'system',
        read: false
      };
      savedNotification = localDb.saveItem('notifications', notification);
    }

    res.status(201).json(savedNotification);
  } catch (error) {
    console.error('Send notification error:', error);
    res.status(500).json({ message: 'Server error creating alert' });
  }
};

// @desc    Get user's notifications
// @route   GET /api/admin/notifications
// @access  Private
exports.getUserNotifications = async (req, res) => {
  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    let notifications;
    if (isMongoConnected) {
      notifications = await Notification.find({
        $or: [
          { userId: req.user._id },
          { userId: null } // Broadcasts
        ]
      }).sort({ createdAt: -1 });
    } else {
      const allNotif = localDb.readData('notifications');
      notifications = allNotif
        .filter(n => n.userId === null || n.userId === req.user._id.toString())
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    res.json(notifications);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ message: 'Server error retrieving notifications' });
  }
};

// @desc    Mark notifications as read
// @route   PUT /api/admin/notifications/read
// @access  Private
exports.markNotificationsAsRead = async (req, res) => {
  const isMongoConnected = mongoose.connection.readyState === 1;

  try {
    if (isMongoConnected) {
      await Notification.updateMany(
        { $or: [{ userId: req.user._id }, { userId: null }] },
        { read: true }
      );
    } else {
      const allNotif = localDb.readData('notifications');
      const updated = allNotif.map(n => {
        if (n.userId === null || n.userId === req.user._id.toString()) {
          return { ...n, read: true };
        }
        return n;
      });
      localDb.writeData('notifications', updated);
    }
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ message: 'Server error marking read' });
  }
};
