// server/routes/api/stats.js

const express = require('express');
const router = express.Router();

const { getLeaderboardStats } = require('../../controllers/statsController');

// @route   GET /api/stats/leaderboard
// @desc    Get detailed leaderboard statistics for batsmen and bowlers
router.get('/leaderboard', getLeaderboardStats);

module.exports = router;