const express = require('express');
const router  = express.Router();
const protect = require('../middleware/auth');
const { getConversations, getMessages, sendMessage } = require('../controllers/messageController');

router.get('/conversations',           protect, getConversations);
router.get('/conversations/:matchId',  protect, getMessages);
router.post('/conversations/:matchId', protect, sendMessage);

module.exports = router;
