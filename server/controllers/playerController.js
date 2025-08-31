// server/controllers/playerController.js

const Player = require('../models/Player');

/**
 * @desc    Create a new player
 * @route   POST /api/players
 * @access  Public
 */
const createPlayer = async (req, res) => {
  try {
    const { name, role, isCaptain, isViceCaptain } = req.body;
    let { bowlingStyle } = req.body; // Make bowlingStyle mutable

    if (!name || !role) {
      return res.status(400).json({ msg: 'Please provide a name and a role for the player' });
    }

    // Check if player already exists
    let player = await Player.findOne({ name });
    if (player) {
      return res.status(400).json({ msg: 'Player with this name already exists' });
    }

    // --- FIX: Handle empty string for bowlingStyle ---
    // If the role is not a bowler or bowlingStyle is an empty string, set it to null.
    if (role !== 'Bowler' || bowlingStyle === '') {
      bowlingStyle = null;
    }

    player = new Player({ name, role, bowlingStyle, isCaptain, isViceCaptain });
    await player.save();
    res.status(201).json(player);

  } catch (err) {
    console.error(err.message);
    // Provide a more specific error message if validation fails
    if (err.name === 'ValidationError') {
        return res.status(400).json({ msg: err.message });
    }
    res.status(500).send('Server Error');
  }
};

/**
 * @desc    Get all players
 * @route   GET /api/players
 * @access  Public
 */
const getAllPlayers = async (req, res) => {
  try {
    const players = await Player.find().sort({ name: 1 }); // Sort alphabetically
    res.json(players);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

module.exports = {
  createPlayer,
  getAllPlayers,
};
