// server/models/Match.js

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const BattingPerformanceSchema = new Schema({
  playerId: { type: Schema.Types.ObjectId, ref: 'Player' },
  runs: { type: Number, default: 0 },
  balls: { type: Number, default: 0 },
  fours: { type: Number, default: 0 },
  sixes: { type: Number, default: 0 },
  isOut: { type: Boolean, default: false },
  dismissalType: { 
    type: String, 
    enum: [null, 'Caught', 'Bowled', 'LBW', 'Run Out', 'Stumped', 'Hit Wicket', 'Other'], 
    default: null 
  },
  fielderId: { type: Schema.Types.ObjectId, ref: 'Player', default: null },
}, { _id: false });

const BowlingPerformanceSchema = new Schema({
  playerId: { type: Schema.Types.ObjectId, ref: 'Player' },
  overs: { type: Number, default: 0 },
  balls: { type: Number, default: 0 },
  runsConceded: { type: Number, default: 0 },
  wickets: { type: Number, default: 0 },
}, { _id: false });

const FallOfWicketSchema = new Schema({
  playerId: { type: Schema.Types.ObjectId, ref: 'Player' },
  dismissalType: { type: String },
  bowlerId: { type: Schema.Types.ObjectId, ref: 'Player' },
  fielderId: { type: Schema.Types.ObjectId, ref: 'Player', default: null },
  score: { type: Number },
  wicketNumber: { type: Number },
  overs: { type: Number },
}, { _id: false });

const InningSchema = new Schema({
  inningNumber: { type: Number, enum: [1, 2] },
  battingTeam: { type: Schema.Types.ObjectId, ref: 'Team' },
  bowlingTeam: { type: Schema.Types.ObjectId, ref: 'Team' },
  score: { type: Number, default: 0 },
  wickets: { type: Number, default: 0 },
  oversBowled: { type: Number, default: 0 },
  battingPerformances: [BattingPerformanceSchema],
  bowlingPerformances: [BowlingPerformanceSchema],
  fallOfWickets: [FallOfWicketSchema],
});

const MatchAwardsSchema = new Schema({
  manOfTheMatch: { type: Schema.Types.ObjectId, ref: 'Player', default: null },
  bestBatsman: { type: Schema.Types.ObjectId, ref: 'Player', default: null },
  bestBowler: { type: Schema.Types.ObjectId, ref: 'Player', default: null },
  superStriker: { type: Schema.Types.ObjectId, ref: 'Player', default: null },
  electricFielder: { type: Schema.Types.ObjectId, ref: 'Player', default: null },
}, { _id: false });


const MatchSchema = new Schema({
  matchName: { type: String, required: true, trim: true },
  teamA: { type: Schema.Types.ObjectId, ref: 'Team', required: true },
  teamB: { type: Schema.Types.ObjectId, ref: 'Team', required: true },
  overs: { type: Number, required: true },
  // --- UPDATED: Added 'suspended' to the list of possible statuses ---
  status: { type: String, required: true, enum: ['upcoming', 'live', 'completed', 'suspended'], default: 'upcoming' },
  matchDate: { type: Date, required: true },
  tossWinner: { type: Schema.Types.ObjectId, ref: 'Team', default: null },
  tossDecision: { type: String, enum: ['bat', 'bowl'], default: null },
  innings: [InningSchema],
  winner: { type: Schema.Types.ObjectId, ref: 'Team', default: null },
  completedAt: { type: Date, default: null },
  awards: { type: MatchAwardsSchema, default: {} },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Match', MatchSchema);