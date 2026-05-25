const express = require('express');
const router = express.Router();
const protect = require('../middleware/auth');
const {
  getMyProfile,
  updateSkills,
  updateMyProfile,
  getUserById,
  getMatchSuggestions,
  listUsers,
} = require('../controllers/userController');

router.get('/', listUsers); // public — used by /browse
router.get('/me', protect, getMyProfile);
router.put('/me', protect, updateMyProfile);
router.put('/me/skills', protect, updateSkills);
router.get('/matches/suggestions', protect, getMatchSuggestions);
router.get('/:id', getUserById); // public — strips email server-side

module.exports = router;