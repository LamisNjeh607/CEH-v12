// backend/routes/playlistRoutes.js
import express from 'express';
import upload from '../config/multer.js';
import Playlist from '../models/Playlist.js';
import Song from '../models/Song.js';

// TEMPORARY HARDCODED USER UNTIL AUTH IS DONE
const GUEST_USER_ID = '66f8a1b2c3d4e5f678901234'; 

const router = express.Router();

/* ============================================================
   CREATE PLAYLIST
============================================================ */
router.post('/', upload.single('cover'), async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Playlist name is required'
      });
    }

    const playlist = await Playlist.create({
      name: name.trim(),
      description: description?.trim() || '',
      user: GUEST_USER_ID,
      cover: req.file ? `/uploads/playlists/${req.file.filename}` : null,
      songs: [],
      isPublic: false,
      totalDuration: 0
    });

    res.status(201).json({ success: true, playlist });

  } catch (error) {
    console.error('Playlist creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create playlist',
      error: error.message
    });
  }
});

/* ============================================================
   SIMPLE GET: Sidebar list
============================================================ */
router.get('/my', async (req, res) => {
  try {
    const playlists = await Playlist.find({ user: GUEST_USER_ID })
      .sort({ createdAt: -1 })
      .select('name cover songs createdAt');

    res.json({ success: true, playlists });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false });
  }
});

/* ============================================================
   ADVANCED GET: Paginated playlists WITH SONG POPULATION
============================================================ */
router.get('/my-playlists', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      sort = 'newest',
      search = '',
      filter = 'all'
    } = req.query;

    let query = { user: GUEST_USER_ID };

    // Search
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filters
    if (filter === 'public') query.isPublic = true;
    if (filter === 'private') query.isPublic = false;

    // Sorting options
    const sortOption = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      name_asc: { name: 1 },
      name_desc: { name: -1 },
      songs_asc: { songCount: 1 },
      songs_desc: { songCount: -1 }
    }[sort] || { createdAt: -1 };

    const skip = (page - 1) * limit;

    // Fetch playlists
    const playlists = await Playlist.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit))
      .populate({
        path: 'songs',
        select: 'title duration audioUrl coverUrl genre',
        populate: [
          { path: 'artist', select: 'name image' },
          { path: 'album', select: 'name cover' }
        ]
      });

    const total = await Playlist.countDocuments(query);

    res.json({
      success: true,
      data: playlists,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1
      }
    });

  } catch (error) {
    console.error('Error fetching playlists:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

/* ============================================================
   PLAYLIST STATS
============================================================ */
router.get('/stats', async (req, res) => {
  try {
    const stats = await Playlist.aggregate([
      { $match: { user: GUEST_USER_ID } },
      {
        $group: {
          _id: null,
          totalPlaylists: { $sum: 1 },
          totalSongs: { $sum: { $size: '$songs' } },
          totalDuration: { $sum: '$totalDuration' },
          publicPlaylists: { $sum: { $cond: ['$isPublic', 1, 0] } },
          privatePlaylists: { $sum: { $cond: ['$isPublic', 0, 1] } }
        }
      }
    ]);

    const result = stats[0] || {
      totalPlaylists: 0,
      totalSongs: 0,
      totalDuration: 0,
      publicPlaylists: 0,
      privatePlaylists: 0
    };

    result.avgSongsPerPlaylist = result.totalPlaylists
      ? Math.round(result.totalSongs / result.totalPlaylists)
      : 0;

    const totalHours = Math.floor(result.totalDuration / 3600);
    const totalMinutes = Math.floor((result.totalDuration % 3600) / 60);

    result.formattedTotalDuration =
      totalHours > 0 ? `${totalHours}h ${totalMinutes}m` : `${totalMinutes}m`;

    res.json({ success: true, data: result });

  } catch (error) {
    res.status(500).json({ success: false });
  }
});

/* ============================================================
   GET SINGLE PLAYLIST (FULL POPULATION)
============================================================ */
router.get('/:id', async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id)
      .populate({
        path: 'songs',
        select: 'title duration audioUrl coverUrl genre',
        populate: [
          { path: 'artist', select: 'name image' },
          { path: 'album', select: 'name cover' }
        ]
      });

    if (!playlist)
      return res.status(404).json({ success: false, message: 'Playlist not found' });

    res.json({ success: true, playlist });

  } catch (error) {
    res.status(500).json({ success: false });
  }
});

/* ============================================================
   ADD SONG TO PLAYLIST
============================================================ */
router.post('/:id/add-song', async (req, res) => {
  try {
    const { songId } = req.body;
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist)
      return res.status(404).json({ success: false, message: 'Playlist not found' });

    if (!playlist.songs.includes(songId)) {
      playlist.songs.push(songId);

      // Auto-update playlist duration
      const song = await Song.findById(songId).select('duration');
      playlist.totalDuration += song.duration;

      await playlist.save();
    }

    await playlist.populate({
      path: 'songs',
      populate: { path: 'artist', select: 'name' }
    });

    res.json({ success: true, playlist });

  } catch (error) {
    res.status(500).json({ success: false });
  }
});

/* ============================================================
   REMOVE SONG FROM PLAYLIST
============================================================ */
router.post('/:id/remove-song', async (req, res) => {
  try {
    const { songId } = req.body;

    const playlist = await Playlist.findById(req.params.id);
    if (!playlist)
      return res.status(404).json({ success: false });

    playlist.songs.pull(songId);

    // Subtract duration
    const song = await Song.findById(songId).select('duration');
    playlist.totalDuration -= song.duration;

    await playlist.save();

    await playlist.populate({
      path: 'songs',
      populate: { path: 'artist', select: 'name' }
    });

    res.json({ success: true, playlist });

  } catch (error) {
    res.status(500).json({ success: false });
  }
});

export default router;
