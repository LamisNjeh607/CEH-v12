// models/LikedSong.js
const mongoose = require('mongoose');

const likedSongSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  song: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Song',
    required: true
  },
  addedAt: {
    type: Date,
    default: Date.now
  }
});

// Prevent duplicate likes (one user can like a song only once)
likedSongSchema.index({ user: 1, song: 1 }, { unique: true });

module.exports = mongoose.model('LikedSong', likedSongSchema);