// backend/models/Playlist.js
import mongoose from 'mongoose';

const playlistSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Playlist name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters']
    },

    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Description too long']
    },

    cover: {
      type: String, // stores path like "/uploads/playlists/123456789-image.jpg"
      default: null
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    songs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Song'
      }
    ],

    isPublic: {
      type: Boolean,
      default: false
    },

    totalDuration: {
      type: Number, // in seconds - optional, for future
      default: 0
    }
  },
  {
    timestamps: true, // adds createdAt & updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual: number of songs
playlistSchema.virtual('songCount').get(function () {
  return this.songs.length;
});

// Index for faster queries
playlistSchema.index({ user: 1, createdAt: -1 });

const Playlist = mongoose.model('Playlist', playlistSchema);

export default Playlist;