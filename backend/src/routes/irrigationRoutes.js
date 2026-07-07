const express = require('express');
const router = express.Router();
const irrigationController = require('../controllers/irrigationController');
const { protect } = require('../middleware/auth');

router.post('/calculate', protect, irrigationController.calculateIrrigation);

module.exports = router;
