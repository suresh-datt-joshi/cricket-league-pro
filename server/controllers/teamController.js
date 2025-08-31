// server/controllers/teamController.js

const Team = require('../models/Team');
const Player = require('../models/Player');
const Match = require('../models/Match');

/**
 * @desc    Create a new team
 * @route   POST /api/teams
 * @access  Public
 */
const createTeam = async (req, res) => {
  try {
    const { teamName } = req.body;
    if (!teamName) {
      return res.status(400).json({ msg: 'Please provide a team name' });
    }

    let team = await Team.findOne({ teamName });
    if (team) {
      return res.status(400).json({ msg: 'Team with this name already exists' });
    }

    team = new Team({ teamName });
    await team.save();
    res.status(201).json(team);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

/**
 * @desc    Get all teams
 * @route   GET /api/teams
 * @access  Public
 */
const getAllTeams = async (req, res) => {
  try {
    const teams = await Team.find().populate('players').sort({ teamName: 1 });
    res.json(teams);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

/**
 * @desc    Add a player to a team
 * @route   POST /api/teams/:teamId/players
 * @access  Public
 */
const addPlayerToTeam = async (req, res) => {
    try {
        const { playerId } = req.body;
        const team = await Team.findById(req.params.teamId);
        const player = await Player.findById(playerId);

        if (!team || !player) {
            return res.status(404).json({ msg: 'Team or Player not found' });
        }

        if (!team.players.includes(playerId)) {
            team.players.push(playerId);
            await team.save();
        }

        const populatedTeam = await Team.findById(team._id).populate('players');
        res.json(populatedTeam);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

/**
 * @desc    Get a single team by its ID
 * @route   GET /api/teams/:id
 * @access  Public
 */
const getTeamById = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id).populate('players');
    if (!team) {
      return res.status(404).json({ msg: 'Team not found' });
    }
    res.json(team);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
    
/**
 * @desc    Remove a player from a team
 * @route   DELETE /api/teams/:teamId/players/:playerId
 * @access  Public
 */
const removePlayerFromTeam = async (req, res) => {
    try {
        const { teamId, playerId } = req.params;
        const team = await Team.findByIdAndUpdate(
            teamId,
            { $pull: { players: playerId } },
            { new: true }
        ).populate('players');

        if (!team) {
            return res.status(404).json({ msg: 'Team not found' });
        }
        res.json(team);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

/**
 * @desc    Delete a team
 * @route   DELETE /api/teams/:teamId
 * @access  Public
 */
const deleteTeam = async (req, res) => {
    try {
        const { teamId } = req.params;

        // Check if the team is involved in any matches
        const existingMatch = await Match.findOne({ $or: [{ teamA: teamId }, { teamB: teamId }] });
        if (existingMatch) {
            return res.status(400).json({ msg: 'Cannot delete team: it is part of an existing match.' });
        }

        const team = await Team.findById(teamId);
        if (!team) {
            return res.status(404).json({ msg: 'Team not found' });
        }

        // Optional: Clear captain/vice-captain roles of players on the team
        if (team.players && team.players.length > 0) {
            await Player.updateMany(
                { _id: { $in: team.players } },
                { $set: { isCaptain: false, isViceCaptain: false } }
            );
        }

        await team.deleteOne();

        res.json({ msg: 'Team removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

/**
 * @desc    Set captain and vice-captain for a team
 * @route   PUT /api/teams/:teamId/roles
 * @access  Public
 */
const setTeamRoles = async (req, res) => {
    try {
        const { teamId } = req.params;
        const { captainId, viceCaptainId } = req.body;

        const team = await Team.findById(teamId);
        if (!team) {
            return res.status(404).json({ msg: 'Team not found' });
        }
        
        // Clear previous captain/vice-captain roles for all players in the team
        await Player.updateMany(
            { _id: { $in: team.players } },
            { $set: { isCaptain: false, isViceCaptain: false } }
        );

        // Set the new captain
        if (captainId) {
            await Player.findByIdAndUpdate(captainId, { $set: { isCaptain: true } });
        }

        // Set the new vice-captain
        if (viceCaptainId) {
            await Player.findByIdAndUpdate(viceCaptainId, { $set: { isViceCaptain: true } });
        }

        const updatedTeam = await Team.findById(teamId).populate('players');
        res.json(updatedTeam);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

module.exports = {
  createTeam,
  getAllTeams,
  addPlayerToTeam,
  getTeamById,
  removePlayerFromTeam,
  deleteTeam,
  setTeamRoles,
};