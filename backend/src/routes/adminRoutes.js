const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');

router.get('/stats', protect, admin, adminController.getDashboardStats);
router.get('/farmers', protect, admin, adminController.getAllFarmers);
router.delete('/farmer/:id', protect, admin, adminController.deleteFarmer);
router.get('/disease-reports', protect, admin, adminController.getAllDiseaseReports);

router.get('/schemes', adminController.getSchemes);
router.post('/scheme', protect, admin, adminController.addScheme);
router.delete('/scheme/:id', protect, admin, adminController.deleteScheme);

router.post('/notification', protect, admin, adminController.sendNotification);
router.get('/notifications', protect, adminController.getUserNotifications);
router.put('/notifications/read', protect, adminController.markNotificationsAsRead);

module.exports = router;
