// server/routes/api/matches.js

const express = require('express');
const router = express.Router();

const {
  scheduleMatch,
  getMatchesByStatus,
  startMatch,
  updateToss,
  getMatchById,
  updateScore,
  suspendMatch, 
  deleteMatch,      // --- NEW: Import the new controller function ---
} = require('../../controllers/matchController');

router.post('/', scheduleMatch);
router.get('/', getMatchesByStatus);
router.get('/:id', getMatchById); 
router.put('/:id/start', startMatch);
router.put('/:id/toss', updateToss);
router.put('/:id/score', updateScore);
router.put('/:id/suspend', suspendMatch); // --- NEW: Add the route to suspend a match ---
router.delete('/:id', deleteMatch); // --- ✅ ADD the new delete route ---

module.exports = router;