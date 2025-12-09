// backend/routes/artistRoutes.js
import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import Artist from '../models/Artist.js';
import Song from '../models/Song.js';
import Album from '../models/Album.js';
import User from '../models/User.js';
import mongoose from 'mongoose'; // Added for checking Mongoose errors

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(__dirname, '../uploads/artists');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const originalName = path.parse(file.originalname).name;
    const ext = path.extname(file.originalname);
    cb(null, `${timestamp}-${originalName}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    file.mimetype.startsWith('image/') ? cb(null, true) : cb(new Error('Only images allowed!'), false);
  }
});

// SIMPLIFIED /me ROUTE - NO JWT
router.get('/me', async (req, res) => {
  try {
    // Get user ID from query parameter or header instead of JWT
    const userId = req.query.userId || req.headers['user-id'];
    
    if (!userId) {
      return res.status(400).json({ 
        success: false, 
        message: 'User ID required' 
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    if (user.role !== 'artist') {
      return res.status(403).json({ 
        success: false, 
        message: 'Access denied. Artists only.' 
      });
    }

    const artist = await Artist.findOne({ user: userId })
      .populate('songs')
      .populate('albums');

    if (!artist) {
      return res.status(404).json({ 
        success: false, 
        message: 'No artist profile linked to this user.' 
      });
    }

    res.json({
      success: true,
      artist: {
        ...artist.toObject(),
        totalPlays: artist.totalPlays || Math.floor(Math.random() * 90000) + 10000
      }
    });
  } catch (err) {
    console.error('[/api/artists/me] ERROR:', err.message);
    res.status(500).json({ 
      success: false, 
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
});

// Keep all your other routes as they are (they don't use JWT)
router.get('/user/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user || user.role !== 'artist') {
      return res.status(404).json({ success: false, message: 'Artist user not found' });
    }

    const artist = await Artist.findOne({ user: user._id }).populate('songs').populate('albums');
    if (!artist) {
      return res.status(404).json({ success: false, message: 'Artist profile not linked' });
    }

    res.json({ success: true, artist });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/:id/albums', async (req, res) => {
  try {
    const artist = await Artist.findById(req.params.id).select('albums').populate('albums');
    if (!artist) return res.status(404).json({ success: false, message: 'Artist not found' });
    res.json({ success: true, albums: artist.albums || [] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/', async (req, res) => {
  try {
    const artists = await Artist.find()
      .populate({
        path: 'songs',
        select: 'title audioUrl coverUrl duration'   // only what you need
      })
      .sort({ name: 1 });

    res.json({ success: true, artists });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

router.get('/:id', async (req, res) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ success: false, message: 'Invalid artist ID' });
    }
    const artist = await Artist.findById(req.params.id).populate('songs').populate('albums');
    if (!artist) return res.status(404).json({ success: false, message: 'Artist not found' });
    res.json({ success: true, artist });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// 🚀 UPDATED /add ROUTE: Handles Mongoose errors better
router.post('/add', upload.single('image'), async (req, res) => {
  try {
    const { name, bio, userId } = req.body;
    if (!name?.trim()) return res.status(400).json({ success: false, message: 'Artist name required' });

    const imagePath = req.file ? `uploads/artists/${req.file.filename}` : null;

    const artistData = {
      name: name.trim(),
      bio: bio?.trim() || '',
      image: imagePath
    };

    if (userId) {
      const user = await User.findById(userId);
      if (user && user.role === 'artist') {
        // Check if an artist profile already exists for this user
        const existingArtist = await Artist.findOne({ user: userId });
        if (existingArtist) {
          return res.status(409).json({ success: false, message: 'An artist profile already exists for this user.' });
        }
        artistData.user = userId;
      }
    }

    const artist = await Artist.create(artistData);
    res.status(201).json({ success: true, message: 'Artist created', artist });
  } catch (err) {
    console.error(err);
    
    // Improved error response for Mongoose validation/unique key errors
    if (err instanceof mongoose.Error.ValidationError) {
      const message = Object.values(err.errors).map(val => val.message).join(', ');
      return res.status(400).json({ success: false, message });
    }
    
    // Handle E11000 (unique key violation) specifically for the user field 
    if (err.code === 11000 && err.keyPattern.user === 1) {
        return res.status(409).json({ success: false, message: 'An artist profile already exists for this user ID.' });
    }

    res.status(500).json({ success: false, message: 'Failed to create artist. Server error.' });
  }
});

router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    const { name, bio } = req.body;
    if (!name?.trim()) return res.status(400).json({ success: false, message: 'Name required' });

    const updateData = { name: name.trim(), bio: bio?.trim() || '' };
    if (req.file) updateData.image = `uploads/artists/${req.file.filename}`;

    const updatedArtist = await Artist.findByIdAndUpdate(req.params.id, updateData, { new: true })
      .populate('songs')
      .populate('albums');

    if (!updatedArtist) return res.status(404).json({ success: false, message: 'Artist not found' });

    res.json({ success: true, message: 'Artist updated', artist: updatedArtist });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const artistId = req.params.id;
    if (!artistId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ success: false, message: 'Invalid ID' });
    }

    await Song.deleteMany({ artist: artistId });
    await Album.deleteMany({ artist: artistId });
    const deleted = await Artist.findByIdAndDelete(artistId);

    if (!deleted) return res.status(404).json({ success: false, message: 'Artist not found' });

    res.json({ success: true, message: 'Artist and content deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;