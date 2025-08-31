// server/models/Team.js

const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const TeamSchema = new Schema({
  teamName: {
    type: String,
    required: true,
    trim: true,
    unique: true,
  },
  // This will be an array of Player ObjectIds, linking them to this team
  players: [{
    type: Schema.Types.ObjectId,
    ref: 'Player', // This tells Mongoose to reference the 'Player' model
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Team', TeamSchema);
