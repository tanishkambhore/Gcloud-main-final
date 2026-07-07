const express = require('express');
const router = express.Router();
const marketController = require('../controllers/marketController');
const { protect } = require('../middleware/auth');

router.post('/predict', protect, marketController.predictMarketPrices);
router.get('/history', protect, marketController.getMarketHistory);

module.exports = router;
