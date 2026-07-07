const express = require('express');
const router = express.Router();
const soilController = require('../controllers/soilController');
const { protect } = require('../middleware/auth');

router.post('/analyze', protect, soilController.analyzeSoil);
router.get('/history', protect, soilController.getSoilHistory);

module.exports = router;
