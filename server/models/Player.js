// server/models/Player.js

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const PlayerSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true,
  },
  role: {
    type: String,
    required: true,
    enum: ['Batsman', 'Bowler', 'All-Rounder', 'Wicket-Keeper'],
  },
  bowlingStyle: {
    type: String,
    enum: [null, 'Fast', 'Medium-Pace', 'Spin', 'Off-Spin', 'Leg-Spin'],
    default: null,
  },
  isCaptain: {
    type: Boolean,
    default: false,
  },
  isViceCaptain: {
    type: Boolean,
    default: false,
  },
  matchesPlayed: {
    type: Number,
    default: 0,
  },
  totalRuns: {
    type: Number,
    default: 0,
  },
  totalWickets: {
    type: Number,
    default: 0,
  },
  // --- NEW: Field to track career catches ---
  totalCatches: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Player', PlayerSchema);