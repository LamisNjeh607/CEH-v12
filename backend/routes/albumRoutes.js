// backend/routes/albumRoutes.js
import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import Album from '../models/Album.js';
import Artist from '../models/Artist.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/albums/');
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'album-' + unique + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

// POST /api/albums — CREATE ALBUM
router.post('/', upload.single('cover'), async (req, res) => {
  try {
    const { name, artist: artistId } = req.body;

    if (!name || !artistId) {
      return res.status(400).json({ success: false, message: 'Name and artist required' });
    }

    const coverPath = req.file ? `/uploads/albums/${req.file.filename}` : null;

    // CREATE ALBUM
    const newAlbum = new Album({
      name,
      artist: artistId,
      cover: coverPath,
      tracks: [],
      trackCount: 0
    });

    // SAVE ALBUM
    await newAlbum.save();        // ← FIXED: was "album.save()"

    // ADD ALBUM TO ARTIST (THIS FIXES THE COUNT!)
    await Artist.findByIdAndUpdate(artistId, {
      $push: { albums: newAlbum._id }
    });

    res.status(201).json({
      success: true,
      message: 'Album created successfully',
      album: newAlbum
    });

  } catch (err) {
    console.error('Album creation error:', err);
    res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
});

export default router;