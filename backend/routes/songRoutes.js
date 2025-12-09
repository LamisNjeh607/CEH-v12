// backend/routes/songRoutes.js
import express from 'express';
import upload from '../middleware/upload.js'; // ← Assume this is configured correctly
import Song from '../models/Song.js';
import Artist from '../models/Artist.js';
import Album from '../models/Album.js';

const router = express.Router();

// GET single song
router.get('/:id', async (req, res) => {
  try {
    const song = await Song.findById(req.params.id)
      .populate('artist', 'name image')
      .populate('album', 'name cover');

    if (!song) return res.status(404).json({ success: false, message: 'Song not found' });

    res.json({ success: true, song });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// CREATE new song ← This handler correctly listens to POST /
router.post('/', upload.fields([
  { name: 'audio', maxCount: 1 },
  { name: 'cover', maxCount: 1 }
]), async (req, res) => {
  try {
    const { title, artist, album } = req.body;

    if (!title || !artist) {
      return res.status(400).json({ success: false, message: 'Title and artist are required' });
    }

    if (!req.files?.audio?.[0]) {
      return res.status(400).json({ success: false, message: 'Audio file is required' });
    }

    const newSong = new Song({
      title: title.trim(),
      artist,
      album: album || null,
      audioUrl: `/uploads/audio/${req.files.audio[0].filename}`,
      coverUrl: req.files.cover?.[0] ? `/uploads/images/${req.files.cover[0].filename}` : null,
      duration: 0 // optional: calculate with ffmpeg later
    });

    await newSong.save();

    // Add song to artist
    await Artist.findByIdAndUpdate(artist, { $push: { songs: newSong._id } });

    // Add song to album if selected
    if (album) {
      await Album.findByIdAndUpdate(album, { $push: { songs: newSong._id } });
    }

    res.json({ success: true, song: newSong });
  } catch (err) {
    console.error('Add song error:', err);
    res.status(500).json({ success: false, message: err.message || 'Failed to add song' });
  }
});

// UPDATE song
router.put('/:id', upload.fields([
  { name: 'audio', maxCount: 1 },
  { name: 'cover', maxCount: 1 }
]), async (req, res) => {
  try {
    const updateData = { title: req.body.title?.trim() };

    if (req.files?.audio?.[0]) {
      updateData.audioUrl = `/uploads/audio/${req.files.audio[0].filename}`;
    }
    if (req.files?.cover?.[0]) {
      updateData.coverUrl = `/uploads/images/${req.files.cover[0].filename}`;
    }

    const song = await Song.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!song) return res.status(404).json({ success: false, message: 'Song not found' });

    res.json({ success: true, song });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Update failed' });
  }
});

// DELETE song
router.delete('/:id', async (req, res) => {
  try {
    const song = await Song.findByIdAndDelete(req.params.id);
    if (!song) return res.status(404).json({ success: false, message: 'Song not found' });

    res.json({ success: true, message: 'Song deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Delete failed' });
  }
});

export default router;