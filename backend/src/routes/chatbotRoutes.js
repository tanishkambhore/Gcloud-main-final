const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbotController');
const { protect } = require('../middleware/auth');

router.post('/ask', protect, chatbotController.askChatbot);
router.get('/history', protect, chatbotController.getChatHistory);
router.delete('/history', protect, chatbotController.clearChatHistory);

module.exports = router;
