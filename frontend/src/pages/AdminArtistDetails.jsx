// src/pages/AdminArtistDetails.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import './AdminArtistDetails.css';

const AdminArtistDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [artist, setArtist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  // Data URL placeholders
  const PLACEHOLDER_ARTIST = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='500' viewBox='0 0 500 500'%3E%3Crect width='500' height='500' fill='%23333'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='24' fill='white'%3ENo Image%3C/text%3E%3C/svg%3E";
  const PLACEHOLDER_SONG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'%3E%3Crect width='60' height='60' fill='%23333'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='10' fill='white'%3ENo Cover%3C/text%3E%3C/svg%3E";

  const fetchArtist = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/artists/${id}`);
      const data = await res.json();

      if (data.success && data.artist) {
        setArtist(data.artist);
        setError('');
      } else {
        setError('Artist not found');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load artist');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArtist();
  }, [id]);

  const handleDeleteSong = async (songId) => {
    if (!confirm('Delete this song permanently?')) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/songs/${songId}`, {
        method: 'DELETE'
      });
      const data = await res.json();

      if (data.success) {
        alert('Song deleted successfully!');
        fetchArtist();
      } else {
        alert(data.message || 'Failed to delete song');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting song');
    }
  };

  const handleDeleteArtist = async () => {
    if (!confirm(`Delete "${artist?.name}" permanently?\nAll songs & albums will be deleted too!`)) return;

    setDeleting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/artists/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        alert('Artist deleted successfully!');
        navigate('/admin/all-artists');
      } else {
        alert(data.message || 'Delete failed');
      }
    } catch (err) {
      alert('Error deleting artist');
    } finally {
      setDeleting(false);
    }
  };

 const getImageUrl = (path) => {
  // 1. No path or empty
  if (!path || path.trim() === '') return PLACEHOLDER_SONG;

  // 2. Already a full URL (data URL, http, etc.)
  if (path.startsWith('data:') || path.startsWith('http') || path.startsWith('https')) {
    return path;
  }

  // 3. Clean leading slash
  let cleanPath = path.trim();
  if (cleanPath.startsWith('/')) {
    cleanPath = cleanPath.slice(1);
  }

  // 4. If path doesn't start with "uploads/", assume it's in uploads/
  if (!cleanPath.startsWith('uploads/') && !cleanPath.includes('/')) {
    cleanPath = `uploads/${cleanPath}`;
  }

  return `${API_BASE_URL}/${cleanPath}`;
};

  const formatDuration = (seconds) => {
    if (!seconds || seconds === 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner-border text-success" />
        <h2>Loading artist...</h2>
      </div>
    );
  }

  if (error || !artist) {
    return (
      <div className="error-state">
        <h2>{error || 'Artist not found'}</h2>
        <Link to="/admin/all-artists" className="btn btn-outline-success">
          Back to Artists
        </Link>
      </div>
    );
  }

  const songs = Array.isArray(artist.songs) ? artist.songs : [];

  return (
    <div className="admin-artist-details">
      <div className="container">
        <div className="header-section">
          <Link to="/admin/all-artists" className="back-btn">
            Back to Artists
          </Link>
        </div>

        <div className="artist-hero">
          <div className="artist-image">
            <img
              src={getImageUrl(artist.image)}
              alt={artist.name}
              onError={(e) => {
                e.target.src = PLACEHOLDER_ARTIST;
                e.target.onerror = null;
              }}
            />
          </div>

          <div className="artist-info">
            <h1 className="artist-name">{artist.name}</h1>
            <p className="artist-bio">{artist.bio || 'No biography available.'}</p>

            <div className="stats-grid">
              <div className="stat-item">
                <h3>{songs.length}</h3>
                <small>Songs</small>
              </div>
              <div className="stat-item">
                <h3>{Array.isArray(artist.albums) ? artist.albums.length : 0}</h3>
                <small>Albums</small>
              </div>
            </div>

            <div className="action-buttons">
              <Link to={`/admin/edit-artist/${id}`} className="btn-edit">Edit Artist</Link>
              <button onClick={handleDeleteArtist} disabled={deleting} className="btn-delete">
                {deleting ? 'Deleting...' : 'Delete Artist'}
              </button>
              <Link to={`/admin/add-song/${id}`} className="btn-add-song">Add Song</Link>
              <Link to={`/admin/add-album/${id}`} className="btn-add-album">Add Album</Link>
            </div>
          </div>
        </div>

        <div className="songs-section">
          <h2 className="section-title">Songs ({songs.length})</h2>

          {songs.length === 0 ? (
            <div className="empty-songs">
              <p>No songs yet. <Link to={`/admin/add-song/${id}`}>Add the first one!</Link></p>
            </div>
          ) : (
            <div className="songs-table-wrapper">
              <table className="songs-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Cover</th>
                    <th>Title</th>
                    <th>Duration</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {songs.map((song, index) => (
                    <tr key={song._id} className="song-row">
                      <td className="index">{index + 1}</td>
                      <td className="cover-cell">
                        <img
                          src={getImageUrl(song.coverUrl)}
                          alt={song.title}
                          onError={(e) => {
                            e.target.src = PLACEHOLDER_SONG;
                            e.target.onerror = null;
                          }}
                        />
                      </td>
                      <td className="title-cell">{song.title || 'Untitled'}</td>
                      <td className="duration-cell">{formatDuration(song.duration)}</td>
                      <td className="actions-cell">
                        <Link
                          to={`/admin/edit-song/${song._id}`}
                          className="btn btn-sm btn-warning me-2"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDeleteSong(song._id)}
                          className="btn btn-sm btn-danger"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminArtistDetails;