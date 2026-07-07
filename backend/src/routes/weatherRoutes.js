const express = require('express');
const router = express.Router();
const weatherController = require('../controllers/weatherController');
const { protect } = require('../middleware/auth');

router.post('/forecast', protect, weatherController.getWeatherForecast);
router.get('/history', protect, weatherController.getWeatherHistory);

module.exports = router;
