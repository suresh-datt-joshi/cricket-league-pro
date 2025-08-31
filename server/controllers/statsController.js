// server/controllers/statsController.js

const Match = require('../models/Match');
const mongoose = require('mongoose');

const getLeaderboardStats = async (req, res) => {
    try {
        // --- Batting Leaderboard Aggregation ---
        const battingLeaderboard = await Match.aggregate([
            // 1. Filter for completed matches only
            { $match: { status: 'completed' } },
            // 2. Deconstruct innings array
            { $unwind: '$innings' },
            // 3. Deconstruct batting performances array
            { $unwind: '$innings.battingPerformances' },
            // 4. Group by player to calculate aggregate stats
            {
                $group: {
                    _id: '$innings.battingPerformances.playerId',
                    totalRuns: { $sum: '$innings.battingPerformances.runs' },
                    totalBallsFaced: { $sum: '$innings.battingPerformances.balls' },
                    inningsPlayed: { $sum: 1 },
                    dismissals: { $sum: { $cond: ['$innings.battingPerformances.isOut', 1, 0] } },
                    highestScore: { $max: '$innings.battingPerformances.runs' },
                    fours: { $sum: '$innings.battingPerformances.fours' },
                    sixes: { $sum: '$innings.battingPerformances.sixes' },
                    fifties: { $sum: { $cond: [{ $and: [{ $gte: ['$innings.battingPerformances.runs', 50] }, { $lt: ['$innings.battingPerformances.runs', 100] }] }, 1, 0] } },
                    hundreds: { $sum: { $cond: [{ $gte: ['$innings.battingPerformances.runs', 100] }, 1, 0] } },
                    matchIds: { $addToSet: '$_id' }
                }
            },
            // 5. Join with Players collection to get names and teams
            {
                $lookup: {
                    from: 'players',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'playerInfo'
                }
            },
            { $unwind: '$playerInfo' },
            // 6. Calculate derived stats (Average, Strike Rate)
            {
                $project: {
                    playerId: '$_id',
                    name: '$playerInfo.name',
                    totalRuns: 1,
                    inningsPlayed: 1,
                    matchesPlayed: { $size: '$matchIds' },
                    highestScore: 1,
                    battingAverage: {
                        $cond: [{ $eq: ['$dismissals', 0] }, '$totalRuns', { $round: [{ $divide: ['$totalRuns', '$dismissals'] }, 2] }]
                    },
                    strikeRate: {
                        $cond: [{ $eq: ['$totalBallsFaced', 0] }, 0, { $round: [{ $multiply: [{ $divide: ['$totalRuns', '$totalBallsFaced'] }, 100] }, 2] }]
                    },
                    hundreds: 1,
                    fifties: 1,
                    fours: 1,
                    sixes: 1,
                }
            },
            // 7. Sort by total runs
            { $sort: { totalRuns: -1 } }
        ]);

        // --- Bowling Leaderboard Aggregation ---
        const bowlingLeaderboard = await Match.aggregate([
            { $match: { status: 'completed' } },
            { $unwind: '$innings' },
            { $unwind: '$innings.bowlingPerformances' },
            // Exclude bowlers who haven't bowled a ball
            { $match: { $or: [{ 'innings.bowlingPerformances.overs': { $gt: 0 } }, { 'innings.bowlingPerformances.balls': { $gt: 0 } }] } },
            {
                $group: {
                    _id: '$innings.bowlingPerformances.playerId',
                    totalWickets: { $sum: '$innings.bowlingPerformances.wickets' },
                    totalRunsConceded: { $sum: '$innings.bowlingPerformances.runsConceded' },
                    totalBallsBowled: { $sum: { $add: [{ $multiply: ['$innings.bowlingPerformances.overs', 6] }, '$innings.bowlingPerformances.balls'] } },
                    inningsBowled: { $sum: 1 },
                    fourWicketHauls: { $sum: { $cond: [{ $eq: ['$innings.bowlingPerformances.wickets', 4] }, 1, 0] } },
                    fiveWicketHauls: { $sum: { $cond: [{ $gte: ['$innings.bowlingPerformances.wickets', 5] }, 1, 0] } },
                    matchIds: { $addToSet: '$_id' },
                    // Store all performances to find the best one later
                    allPerformances: { $push: '$innings.bowlingPerformances' }
                }
            },
            {
                $lookup: {
                    from: 'players',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'playerInfo'
                }
            },
            { $unwind: '$playerInfo' },
            {
                $project: {
                    playerId: '$_id',
                    name: '$playerInfo.name',
                    totalWickets: 1,
                    matchesPlayed: { $size: '$matchIds' },
                    inningsBowled: 1,
                    bowlingAverage: {
                        $cond: [{ $eq: ['$totalWickets', 0] }, '$totalRunsConceded', { $round: [{ $divide: ['$totalRunsConceded', '$totalWickets'] }, 2] }]
                    },
                    economyRate: {
                        $cond: [{ $eq: ['$totalBallsBowled', 0] }, 0, { $round: [{ $divide: ['$totalRunsConceded', { $divide: ['$totalBallsBowled', 6] }] }, 2] }]
                    },
                    bowlingStrikeRate: {
                         $cond: [{ $eq: ['$totalWickets', 0] }, 0, { $round: [{ $divide: ['$totalBallsBowled', '$totalWickets'] }, 2] }]
                    },
                    fourWicketHauls: 1,
                    fiveWicketHauls: 1,
                    allPerformances: 1,
                }
            },
            { $sort: { totalWickets: -1, bowlingAverage: 1 } }
        ]);
        
        // Post-process to find best bowling figures (easier in JS than complex aggregation)
        bowlingLeaderboard.forEach(bowler => {
            const best = bowler.allPerformances.reduce((best, current) => {
                if (current.wickets > best.wickets) return current;
                if (current.wickets === best.wickets && current.runsConceded < best.runsConceded) return current;
                return best;
            });
            bowler.bestBowling = `${best.wickets}/${best.runsConceded}`;
            delete bowler.allPerformances; // Clean up the object
        });

        res.json({ battingLeaderboard, bowlingLeaderboard });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

module.exports = {
    getLeaderboardStats
};