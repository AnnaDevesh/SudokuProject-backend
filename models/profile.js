// models/Player.js
const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  stats: {
    easy: {
      type: Number,
      default: 0,
      min: 0
    },
    medium: {
      type: Number,
      default: 0,
      min: 0
    },
    hard: {
      type: Number,
      default: 0,
      min: 0
    }
  }
}, {
  timestamps: true // adds createdAt and updatedAt
});

// Model name changed from 'User' to 'Player'
module.exports = mongoose.model('Player', profileSchema);
