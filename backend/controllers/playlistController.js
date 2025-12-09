// backend/controllers/playlistController.js
import Playlist from '../models/Playlist.js';
import User from '../models/User.js';

// Get all playlists for a user
export const getUserPlaylists = async (req, res) => {
  try {
    const userId = req.user._id; // Assuming you have authentication middleware
    
    const playlists = await Playlist.find({ user: userId })
      .populate('user', 'username email')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: playlists.length,
      data: playlists
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Get all public playlists
export const getPublicPlaylists = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    
    const query = {
      isPublic: true,
      ...(search && {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ]
      })
    };
    
    const playlists = await Playlist.find(query)
      .populate('user', 'username')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Playlist.countDocuments(query);
    
    res.json({
      success: true,
      data: playlists,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single playlist by ID
export const getPlaylistById = async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id)
      .populate('user', 'username')
      .populate('songs'); // Assuming songs are references
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        error: 'Playlist not found'
      });
    }
    
    // Check if user can view (owner or public)
    if (!playlist.isPublic && req.user._id.toString() !== playlist.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this playlist'
      });
    }
    
    res.json({
      success: true,
      data: playlist
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Add this function for stats if needed
export const getPlaylistStats = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const stats = await Playlist.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          totalPlaylists: { $sum: 1 },
          totalSongs: { $sum: { $size: '$songs' } },
          totalDuration: { $sum: '$totalDuration' },
          publicPlaylists: { $sum: { $cond: ['$isPublic', 1, 0] } }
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

    result.privatePlaylists = result.totalPlaylists - result.publicPlaylists;
    
    // Format duration
    const hours = Math.floor(result.totalDuration / 3600);
    const minutes = Math.floor((result.totalDuration % 3600) / 60);
    result.formattedTotalDuration = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};