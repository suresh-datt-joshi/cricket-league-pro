// server/controllers/matchController.js

const Match = require('../models/Match');
const Player = require('../models/Player');

// --- Helper function to calculate match awards ---
const calculateMatchAwards = (match) => {
    // This function's logic remains unchanged.
    const allBatting = [...match.innings[0].battingPerformances, ...match.innings[1].battingPerformances];
    const allBowling = [...match.innings[0].bowlingPerformances, ...match.innings[1].bowlingPerformances];

    if (allBatting.length === 0) return {};

    const bestBatsman = allBatting.reduce((prev, curr) => (curr.runs > prev.runs) ? curr : prev);

    const bestBowler = allBowling.length > 0 ? allBowling.reduce((prev, curr) => {
        if (curr.wickets > prev.wickets) return curr;
        if (curr.wickets === prev.wickets && curr.runsConceded < prev.runsConceded) return curr;
        return prev;
    }) : null;

    const eligibleStrikers = allBatting.filter(p => p.balls >= 10);
    const superStriker = eligibleStrikers.length > 0
        ? eligibleStrikers.reduce((prev, curr) => {
            const prevSR = prev.balls > 0 ? (prev.runs / prev.balls) * 100 : 0;
            const currSR = curr.balls > 0 ? (curr.runs / curr.balls) * 100 : 0;
            return (currSR > prevSR) ? curr : prev;
        })
        : bestBatsman;

    const fieldingContributions = {};
    allBatting.forEach(perf => {
        if (perf.fielderId && ['Caught', 'Run Out', 'Stumped'].includes(perf.dismissalType)) {
            const fielderStr = perf.fielderId.toString();
            fieldingContributions[fielderStr] = (fieldingContributions[fielderStr] || 0) + 1;
        }
    });
    let electricFielderId = null;
    if (Object.keys(fieldingContributions).length > 0) {
        electricFielderId = Object.keys(fieldingContributions).reduce((a, b) => fieldingContributions[a] > fieldingContributions[b] ? a : b);
    }

    let manOfTheMatch = bestBatsman;
    if (match.winner) {
        const winningTeamDetails = match.teamA._id.equals(match.winner) ? match.teamA : match.teamB;
        const winningTeamPlayerIds = winningTeamDetails.players.map(p => p._id.toString());

        const bestBatsmanOnWinningTeam = winningTeamPlayerIds.includes(bestBatsman.playerId.toString());
        const bestBowlerOnWinningTeam = bestBowler && winningTeamPlayerIds.includes(bestBowler.playerId.toString());

        if (bestBatsmanOnWinningTeam && bestBowlerOnWinningTeam) {
            manOfTheMatch = (bestBatsman.runs > (bestBowler.wickets * 15)) ? bestBatsman : bestBowler;
        } else if (bestBatsmanOnWinningTeam) {
            manOfTheMatch = bestBatsman;
        } else if (bestBowlerOnWinningTeam) {
            manOfTheMatch = bestBowler;
        }
    }

    return {
        manOfTheMatch: manOfTheMatch?.playerId || null,
        bestBatsman: bestBatsman?.playerId || null,
        bestBowler: bestBowler?.playerId || null,
        superStriker: superStriker?.playerId || null,
        electricFielder: electricFielderId,
    };
};

const scheduleMatch = async (req, res) => {
  // This function's logic remains unchanged.
  try {
    const { matchName, teamA, teamB, overs, matchDate } = req.body;
    if (!matchName || !teamA || !teamB || !overs || !matchDate) {
      return res.status(400).json({ msg: 'Please provide all required fields for the match' });
    }
    const newMatch = new Match({ matchName, teamA, teamB, overs, matchDate, status: 'upcoming' });
    await newMatch.save();
    const populatedMatch = await Match.findById(newMatch._id).populate('teamA teamB', 'teamName');
    res.status(201).json(populatedMatch);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

const startMatch = async (req, res) => {
  // This function's logic remains unchanged.
  try {
    const existingLiveMatch = await Match.findOne({ status: 'live' });
    if (existingLiveMatch) {
      return res.status(400).json({ msg: 'Another match is already in progress. Please complete it first.' });
    }
    const match = await Match.findByIdAndUpdate(
      req.params.id,
      { status: 'live' },
      { new: true }
    ).populate('teamA teamB', 'teamName');
    if (!match) {
      return res.status(404).json({ msg: 'Match not found' });
    }
    res.json(match);
  } catch (err)
 {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

const updateToss = async (req, res) => {
  // This function's logic remains unchanged.
  try {
    const { tossWinner, tossDecision } = req.body;
    const match = await Match.findByIdAndUpdate(
      req.params.id,
      { tossWinner, tossDecision },
      { new: true }
    ).populate('teamA teamB', 'teamName');
    if (!match) {
      return res.status(404).json({ msg: 'Match not found' });
    }
    res.json(match);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

const getMatchById = async (req, res) => {
  // This function's logic remains unchanged.
  try {
    const match = await Match.findById(req.params.id)
      .populate({
        path: 'teamA',
        populate: { path: 'players', model: 'Player' }
      })
      .populate({
        path: 'teamB',
        populate: { path: 'players', model: 'Player' }
      });
    if (!match) {
      return res.status(404).json({ msg: 'Team not found' });
    }
    res.json(match);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

const updateScore = async (req, res) => {
    // --- ✅ START: ERROR FIX - Added retry logic for concurrency ---
    let saved = false;
    let attempts = 0;
    const maxAttempts = 5; // Max number of retries for the save operation

    while (!saved && attempts < maxAttempts) {
        try {
            // Re-fetch the match document in every attempt to get the latest version
            const match = await Match.findById(req.params.id)
                .populate({
                    path: 'teamA',
                    populate: { path: 'players' }
                })
                .populate({
                    path: 'teamB',
                    populate: { path: 'players' }
                });

            if (!match) {
                // If match is deleted mid-game, stop retrying.
                return res.status(404).json({ msg: 'Match not found' });
            }

            const {
                inningNumber, score, wickets, overs, balls,
                battingTeam, bowlingTeam, battingPerformances, bowlingPerformances,
                fallOfWickets
            } = req.body;

            let inning = match.innings.find(inn => inn.inningNumber === inningNumber);
            if (!inning) {
                inning = { inningNumber, battingTeam, bowlingTeam };
                match.innings.push(inning);
                inning = match.innings[match.innings.length - 1]; // Get the pushed object reference
            }
            
            // The original logic for updating the match object remains the same
            const oldCatches = new Map();
            inning.battingPerformances.forEach(p => {
                if (p.dismissalType === 'Caught' && p.fielderId) {
                    oldCatches.set(p.fielderId.toString(), (oldCatches.get(p.fielderId.toString()) || 0) + 1);
                }
            });

            inning.battingPerformances = battingPerformances.map(p => ({ ...p }));
            inning.bowlingPerformances = bowlingPerformances.map(p => ({ ...p }));
            if (fallOfWickets) {
                inning.fallOfWickets = fallOfWickets.map(fow => ({ ...fow }));
            }
            inning.score = score;
            inning.wickets = wickets;
            inning.oversBowled = parseFloat(`${overs}.${balls}`);

            const newCatches = new Map();
            inning.battingPerformances.forEach(p => {
                if (p.dismissalType === 'Caught' && p.fielderId) {
                    newCatches.set(p.fielderId.toString(), (newCatches.get(p.fielderId.toString()) || 0) + 1);
                }
            });

            for (const [fielderId, count] of newCatches.entries()) {
                const old_count = oldCatches.get(fielderId) || 0;
                if (count > old_count) {
                    await Player.findByIdAndUpdate(fielderId, { $inc: { totalCatches: count - old_count } });
                }
            }

            const currentBattingTeamDetails = match.teamA._id.equals(inning.battingTeam) ? match.teamA : match.teamB;
            const isAllOut = wickets >= currentBattingTeamDetails.players.length - 1;
            const isOversFinished = overs >= match.overs;

            if (inningNumber === 1 && isAllOut) {
                // Logic for early end of first innings
            }

            if (inningNumber === 2 && match.status === 'live') {
                const firstInning = match.innings.find(inn => inn.inningNumber === 1);
                if (firstInning) {
                    const targetScore = firstInning.score + 1;
                    const isTargetReached = score >= targetScore;
                    if (isTargetReached || isOversFinished || isAllOut) {
                        match.status = 'completed';
                        match.completedAt = new Date();
                        if (inning.score > firstInning.score) {
                            match.winner = inning.battingTeam;
                        } else if (firstInning.score > inning.score) {
                            match.winner = firstInning.battingTeam;
                        } else {
                            match.winner = null; // Tie
                        }
                        match.awards = calculateMatchAwards(match);
                    }
                }
            }

            const updatedMatch = await match.save();
            saved = true; // Success! Exit the while loop.

            // Populate the final saved match and send it back
            const populatedMatch = await Match.findById(updatedMatch._id)
                .populate('winner', 'teamName')
                .populate('awards.manOfTheMatch', 'name')
                .populate('awards.bestBatsman', 'name')
                .populate('awards.bestBowler', 'name')
                .populate('awards.superStriker', 'name')
                .populate('awards.electricFielder', 'name');

            return res.json(populatedMatch); // Send successful response

        } catch (err) {
            if (err.name === 'VersionError') {
                attempts++;
                console.log(`VersionError on attempt ${attempts}/${maxAttempts}. Retrying...`);
                if (attempts >= maxAttempts) {
                    console.error('Max retries reached for VersionError. Aborting.');
                    return res.status(500).send('Server is busy. Could not save score. Please try again.');
                }
            } else {
                // For any other type of error, exit immediately.
                console.error(err.message);
                return res.status(500).send('Server Error');
            }
        }
    }
    // --- ✅ END: ERROR FIX ---
};


// The rest of the functions in this file remain unchanged.
const suspendMatch = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);

    if (!match) {
      return res.status(404).json({ msg: 'Match not found' });
    }

    if (match.status !== 'live') {
      return res.status(400).json({ msg: 'Only a live match can be suspended.' });
    }

    match.status = 'suspended';
    await match.save();

    res.json(match);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

const getMatchesByStatus = async (req, res) => {
  try {
    const { status, statuses } = req.query;
    let filter = {};

    if (statuses) {
      const statusArray = statuses.split(',');
      filter = { status: { $in: statusArray } };
    } else if (status === 'live') {
      const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
      filter = {
        $or: [
          { status: 'live' },
          { status: 'completed', completedAt: { $gte: oneMinuteAgo } }
        ]
      };
    } else if (status) {
      filter = { status };
    }

    const matches = await Match.find(filter)
      .populate('teamA', 'teamName')
      .populate('teamB', 'teamName')
      .populate('winner', 'teamName')
      .populate({ path: 'innings.battingPerformances.playerId', select: 'name role' })
      .populate({ path: 'innings.bowlingPerformances.playerId', select: 'name role' })
      .populate({ path: 'innings.fallOfWickets.playerId', select: 'name' })
      .populate({ path: 'innings.fallOfWickets.bowlerId', select: 'name' })
      .populate({ path: 'innings.fallOfWickets.fielderId', select: 'name' })
      .populate({ path: 'awards.manOfTheMatch', select: 'name' })
      .populate({ path: 'awards.bestBatsman', select: 'name' })
      .populate({ path: 'awards.bestBowler', select: 'name' })
      .populate({ path: 'awards.superStriker', select: 'name' })
      .populate({ path: 'awards.electricFielder', select: 'name' })
      .sort({ matchDate: -1 });
      
    res.json(matches);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

const deleteMatch = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);

    if (!match) {
      return res.status(404).json({ msg: 'Match not found' });
    }

    await match.deleteOne();

    res.json({ msg: 'Match removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

module.exports = {
  scheduleMatch,
  getMatchesByStatus,
  startMatch,
  updateToss,
  getMatchById,
  updateScore,
  suspendMatch,
  deleteMatch,
};