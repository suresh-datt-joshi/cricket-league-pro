// server/routes/api/players.js

const express = require('express');
const router = express.Router();

const {
  createPlayer,
  getAllPlayers
} = require('../../controllers/playerController');

// @route   POST /api/players
// @desc    Create a new player
router.post('/', createPlayer);

// @route   GET /api/players
// @desc    Get all players
router.get('/', getAllPlayers);

module.exports = router;
