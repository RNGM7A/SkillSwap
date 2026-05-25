const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const {
  sendMatchRequest,
  getMyMatches,
  respondToMatch
} = require('../controllers/matchController');
const { startSession } = require('../controllers/sessionController');

router.post('/request', protect, sendMatchRequest);
router.get('/', protect, getMyMatches);
router.put('/:id/respond', protect, respondToMatch);
router.post('/:id/session', protect, startSession);

module.exports = router;