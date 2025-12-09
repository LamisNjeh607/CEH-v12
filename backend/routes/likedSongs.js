import express from 'express';
import User from '../models/User.js';
import Song from '../models/Song.js';

const router = express.Router();

// Middleware to get current user ID
const getCurrentUserId = (req) => {
  // If you have sessions
  if (req.session && req.session.userId) return req.session.userId;

  // Fallback: if you pass userId from frontend
  if (req.body.userId) return req.body.userId;
  if (req.query.userId) return req.query.userId;

  return null;
};

// ==================== FETCH LIKED SONGS ====================
router.get('/', async (req, res) => {
  try {
    const userId = getCurrentUserId(req);
    if (!userId) return res.status(401).json({ success: false, message: 'Not authenticated' });

    const user = await User.findById(userId).populate('likedSongs.song');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.json({ success: true, data: user.likedSongs });
  } catch (err) {
    console.error('Error fetching liked songs:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ==================== ADD LIKED SONG ====================
router.post('/add', async (req, res) => {
  try {
    const userId = getCurrentUserId(req);
    const { songId } = req.body;
    if (!userId) return res.status(401).json({ success: false, message: 'Not authenticated' });
    if (!songId) return res.status(400).json({ success: false, message: 'Song ID is required' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const alreadyLiked = user.likedSongs.some(ls => ls.song.toString() === songId);
    if (!alreadyLiked) user.likedSongs.push({ song: songId });
    await user.save();

    res.json({ success: true, likedSong: { _id: songId } });
  } catch (err) {
    console.error('Error adding liked song:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ==================== REMOVE LIKED SONG ====================
router.delete('/remove/:id', async (req, res) => {
  try {
    const userId = getCurrentUserId(req);
    const songId = req.params.id;
    if (!userId) return res.status(401).json({ success: false, message: 'Not authenticated' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.likedSongs = user.likedSongs.filter(ls => ls.song.toString() !== songId);
    await user.save();

    res.json({ success: true });
  } catch (err) {
    console.error('Error removing liked song:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ==================== SYNC LIKED SONGS ====================
// Optional: sync localStorage liked songs with backend
router.post('/sync', async (req, res) => {
  try {
    const userId = getCurrentUserId(req);
    const { songs } = req.body; // array of song IDs
    if (!userId) return res.status(401).json({ success: false, message: 'Not authenticated' });
    if (!Array.isArray(songs)) return res.status(400).json({ success: false, message: 'Songs array required' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Add only new songs
    songs.forEach(songId => {
      if (!user.likedSongs.some(ls => ls.song.toString() === songId)) {
        user.likedSongs.push({ song: songId });
      }
    });

    await user.save();

    res.json({ success: true, message: 'Liked songs synced successfully', likedSongs: user.likedSongs });
  } catch (err) {
    console.error('Error syncing liked songs:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
