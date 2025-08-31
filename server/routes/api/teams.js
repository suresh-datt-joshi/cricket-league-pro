// server/routes/api/teams.js

const express = require('express');
const router = express.Router();

const {
  createTeam,
  getAllTeams,
  addPlayerToTeam,
  getTeamById,
  removePlayerFromTeam, // --- NEW ---
  deleteTeam,           // --- NEW ---
  setTeamRoles,         // --- NEW ---
} = require('../../controllers/teamController');

// @route   POST /api/teams
// @desc    Create a new team
router.post('/', createTeam);

// @route   GET /api/teams
// @desc    Get all teams
router.get('/', getAllTeams);

// @route   GET /api/teams/:id
// @desc    Get a single team by ID
router.get('/:id', getTeamById);

// @route   DELETE /api/teams/:teamId
// @desc    Delete a team
router.delete('/:teamId', deleteTeam);

// @route   POST /api/teams/:teamId/players
// @desc    Add a player to a specific team
router.post('/:teamId/players', addPlayerToTeam);

// @route   DELETE /api/teams/:teamId/players/:playerId
// @desc    Remove a player from a team
router.delete('/:teamId/players/:playerId', removePlayerFromTeam);

// @route   PUT /api/teams/:teamId/roles
// @desc    Set the captain and vice-captain for a team
router.put('/:teamId/roles', setTeamRoles);

module.exports = router;