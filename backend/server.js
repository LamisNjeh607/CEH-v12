// backend/server.js
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import path from 'path';
import { fileURLToPath } from 'url';
import User from './models/User.js';
import songRoutes from './routes/songRoutes.js';
import authRoutes from './routes/auth.js';
import playlistRoutes from './routes/playlistRoutes.js';
import likedSongsRoutes from './routes/likedSongs.js';
import Artist from './models/Artist.js';
import Song from './models/Song.js';
import Album from './models/Album.js';
import artistRoutes from './routes/artistRoutes.js';

import albumRoutes from './routes/albumRoutes.js';

dotenv.config();

// Fix __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ==================== MIDDLEWARE ====================
// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS — allow credentials (cookies/sessions)
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174'],
  credentials: true
}));

// Session middleware — stores session in MongoDB
app.use(session({
  secret: process.env.SESSION_SECRET || 'spotify-clone-super-secret-session-key-2025',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/clean_spotify',
    collectionName: 'sessions'
  }),
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    httpOnly: true,
    secure: false,
    sameSite: 'lax'
  }
}));
// backend/server.js

// ... existing routes
app.use('/api/liked-songs', likedSongsRoutes);
app.use('/api/artists', artistRoutes);

// ⬅️ ADD THIS LINE to mount the album router
app.use('/api/albums', albumRoutes);

// Artists

// ...
// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ==================== ROUTES ====================
// Auth routes
app.use('/api/auth', authRoutes);

// Playlist routes
app.use('/api/playlists', playlistRoutes);
app.use('/api/songs', songRoutes);
// Liked songs routes
app.use('/api/liked-songs', likedSongsRoutes);
app.use('/api/artists', artistRoutes);
// Artists
app.get('/api/artists', async (req, res) => {
  try {
    const artists = await Artist.find()
      .select('_id name bio image songs albums createdAt updatedAt')
      .sort({ createdAt: -1 });

    if (!artists.length) return res.json({ success: true, count: 0, artists: [] });

    const artistsWithSongs = await Promise.all(
      artists.map(async artist => {
        const data = artist.toObject();
        const songs = data.songs?.length
          ? await Song.find({ _id: { $in: data.songs } }).select('_id title duration audioUrl coverUrl genre')
          : [];

        return {
          _id: data._id,
          name: data.name || 'Unknown Artist',
          bio: data.bio || '',
          image: data.image || '',
          songs,
          albums: data.albums || [],
          songCount: songs.length
        };
      })
    );

    res.json({ success: true, count: artistsWithSongs.length, artists: artistsWithSongs });
  } catch (err) {
    console.error('Error fetching artists:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Also add the role update route
app.put('/api/users/:userId/role', async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    // Validate role
    if (!['user', 'artist', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    // Don't allow changing admin role unless you're super admin
    const user = await User.findById(userId);
    if (user.role === 'admin' && role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Cannot modify admin role from this endpoint' 
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, user: updatedUser });
  } catch (err) {
    console.error('Error updating user role:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});
// Single artist
app.get('/api/artists/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid artist ID' });
    }

    const artist = await Artist.findById(req.params.id);
    if (!artist) return res.status(404).json({ success: false, message: 'Artist not found' });

    const songs = artist.songs?.length
      ? await Song.find({ _id: { $in: artist.songs } })
          .select('_id title duration audioUrl coverUrl genre')
          .populate('artist', 'name')
          .populate('album', 'name')
      : [];

    res.json({
      success: true,
      artist: {
        _id: artist._id,
        name: artist.name,
        bio: artist.bio || '',
        image: artist.image || '',
        songs,
        albums: artist.albums || [],
      }
    });
  } catch (err) {
    console.error('Error fetching artist:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Songs
app.get('/api/songs', async (req, res) => {
  try {
    const songs = await Song.find()
      .populate('artist', 'name image')
      .populate('album', 'name cover')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ success: true, count: songs.length, songs });
  } catch (err) {
    console.error('Error fetching songs:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  const statusMap = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  res.json({
    status: 'ok',
    mongodb: { status: statusMap[mongoose.connection.readyState] || 'unknown', name: mongoose.connection.name },
    session: !!req.session.userId
  });
});

// Welcome
app.get('/api', (req, res) => {
  res.json({ message: 'Spotify Clone API – Session Auth Ready!' });
});

// ==================== DATABASE CONNECTION ====================
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/clean_spotify';
mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// ==================== START SERVER ====================
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`Login: POST http://localhost:${PORT}/api/auth/login`);
});

export default app;