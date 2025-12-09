// backend/models/Artist.js
import mongoose from 'mongoose';

const artistSchema = new mongoose.Schema({
  name: String,
  image: String,
  bio: String,
  // 💡 FIX: Removed 'required: true' to allow artist creation without a linked user ID
  // Added 'sparse: true' to allow multiple documents to have a null/undefined user
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, sparse: true }, 
  songs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Song' }],
  albums: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Album' }]
});

export default mongoose.model('Artist', artistSchema);