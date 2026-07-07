const express = require('express');
const router = express.Router();
const diseaseController = require('../controllers/diseaseController');
const { protect } = require('../middleware/auth');
const upload = require('../config/multer');

router.post('/analyze', protect, upload.single('file'), diseaseController.analyzeImage);
router.get('/history', protect, diseaseController.getHistory);
router.get('/report/:id', protect, diseaseController.getReportById);
router.delete('/report/:id', protect, diseaseController.deleteReport);

module.exports = router;
