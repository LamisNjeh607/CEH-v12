// backend/models/Song.js
import mongoose from 'mongoose';

const songSchema = new mongoose.Schema({
  title: { type: String, required: true },
  artist: { type: mongoose.Schema.Types.ObjectId, ref: 'Artist', required: true },
  album: { type: mongoose.Schema.Types.ObjectId, ref: 'Album' },
  audioUrl: { type: String, required: true },
  coverUrl: String,
  duration: Number,
  plays: { type: Number, default: 0 }
}, { timestamps: true });

// Check if the model already exists to avoid OverwriteModelError
const Song = mongoose.models.Song || mongoose.model('Song', songSchema);

export default Song;