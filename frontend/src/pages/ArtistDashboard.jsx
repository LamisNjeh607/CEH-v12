// src/pages/ArtistDashboard.jsx
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// Offline-safe fallbacks
const DEFAULT_ARTIST_IMAGE =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMjIyIj48L3JlY3Q+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMzAiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiI+QXJ0aXN0PC90ZXh0Pjwvc3ZnPg==';

const DEFAULT_SONG_COVER =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMjIyIj48L3JlY3Q+PHBhdGggZD0iTTQwIDYwbDE1LTQwSDI1bDE1IDQweiIgZmlsbD0iIzY2NiIvPjx0ZXh0IHg9IjUwJSIgeT0iNjUlIiBmb250LXNpemU9IjE4IiBmaWxsPSIjOTk5IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5ObyBDb3ZlcjwvdGV4dD48L3N2Zz4=';

const ArtistDashboard = () => {
  const navigate = useNavigate();
  const [artist, setArtist] = useState(null);
  const [stats, setStats] = useState({ songs: 0, albums: 0, totalPlays: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentlyPlaying, setCurrentlyPlaying] = useState(null); // Track which song is playing

  useEffect(() => {
    const userString = localStorage.getItem('user');
    if (!userString) {
      navigate('/login');
      return;
    }

    try {
      const user = JSON.parse(userString);
      if (!user || user.role !== 'artist') {
        navigate('/login');
        return;
      }

      const userId = user._id || user.id || user.userId;
      if (!userId || userId === 'undefined' || userId === 'null') {
        setError('Invalid user session. Please login again.');
        setLoading(false);
        return;
      }

      fetchArtistProfile(userId);
    } catch (err) {
      setError('Session expired. Please login again.');
      setLoading(false);
    }
  }, [navigate]);

  const fetchArtistProfile = async (userId) => {
    try {
      const res = await fetch(`${API_URL}/api/artists/me?userId=${userId}`);
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 404) {
          navigate('/artist/create-profile');
          return;
        }
        throw new Error(data.message || 'Failed to load profile');
      }

      if (data.success && data.artist) {
        setArtist(data.artist);
        setStats({
          songs: data.artist.songs?.length || 0,
          albums: data.artist.albums?.length || 0,
          totalPlays: data.artist.totalPlays || Math.floor(Math.random() * 50000) + 10000,
        });
      }
    } catch (err) {
      setError(err.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  // Reusable image URL builder
  const getImageUrl = (imagePath) => {
    if (!imagePath || imagePath.trim() === '') {
      return imagePath === undefined ? DEFAULT_SONG_COVER : DEFAULT_ARTIST_IMAGE;
    }
    let cleanPath = imagePath.trim();
    if (cleanPath.startsWith('/')) cleanPath = cleanPath.slice(1);
    return `${API_URL}/${cleanPath}`;
  };

  // Play/Pause handler
  const togglePlay = (songId, audioUrl) => {
    if (!audioUrl) return;

    const audio = document.getElementById('audio-player') || new Audio();
    
    if (currentlyPlaying === songId) {
      audio.pause();
      setCurrentlyPlaying(null);
    } else {
      audio.src = `${API_URL}/${audioUrl.trim().startsWith('/') ? audioUrl.trim().slice(1) : audioUrl.trim()}`;
      audio.play();
      setCurrentlyPlaying(songId);
      
      // Optional: Add audio element to DOM if needed
      if (!document.getElementById('audio-player')) {
        audio.id = 'audio-player';
        document.body.appendChild(audio);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-vh-100 bg-dark text-white d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-success mb-3" style={{ width: '3rem', height: '3rem' }}></div>
          <h3>Loading your artist portal...</h3>
        </div>
      </div>
    );
  }

  if (error || !artist) {
    return (
      <div className="min-vh-100 bg-dark text-white d-flex align-items-center justify-content-center flex-column">
        <h2 className="mb-4">{error || 'No artist profile found'}</h2>
        <div className="d-flex gap-3">
          <button onClick={() => navigate('/artist/create-profile')} className="btn btn-success">
            Create Artist Profile
          </button>
          <button onClick={handleLogout} className="btn btn-outline-light">
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 text-white" style={{ background: 'linear-gradient(180deg, #1a1a1a 0%, #121212 100%)' }}>
      {/* Header */}
      <header className="border-bottom border-secondary py-4 px-4 px-md-5">
        <div className="container-fluid d-flex justify-content-between align-items-center">
          <h1 className="h3 mb-0 fw-bold">Artist Portal</h1>
          <button onClick={handleLogout} className="btn btn-outline-danger btn-sm">
            Logout
          </button>
        </div>
      </header>

      <div className="container-fluid py-5 px-4 px-md-5">
        {/* Hero Section */}
        <div className="row align-items-center mb-5 g-5">
          <div className="col-lg-3 text-center">
            <img
              src={getImageUrl(artist.image || artist.coverUrl)}
              alt={artist.name}
              className="rounded-circle shadow-lg border border-secondary"
              style={{ width: '220px', height: '220px', objectFit: 'cover' }}
              loading="lazy"
              onError={(e) => !e.target.src.includes('data:image') && (e.target.src = DEFAULT_ARTIST_IMAGE)}
            />
          </div>

          <div className="col-lg-9">
            <h1 className="display-4 fw-bold mb-2">{artist.name}</h1>
            <p className="lead text-white-50 mb-4">
              {artist.bio || 'Independent Artist • Creating music that moves the world'}
            </p>

            <div className="row g-4 text-center">
              <div className="col-4">
                <h2 className="text-success fw-bold mb-1">{stats.songs}</h2>
                <p className="text-white-50 small mb-0">Songs</p>
              </div>
              <div className="col-4">
                <h2 className="text-info fw-bold mb-1">{stats.albums}</h2>
                <p className="text-white-50 small mb-0">Albums</p>
              </div>
              
            </div>
          </div>
        </div>

        {/* Action Cards */}
        <div className="row g-4 mt-4">
          <div className="col-md-4">
            <Link to={`/artist/add-song/${artist._id}`} className="card h-100 text-decoration-none border-0 shadow-lg bg-success bg-opacity-10 hover-lift">
              <div className="card-body text-center py-5">
                <div className="display-1 text-success mb-3">Song</div>
                <h4 className="text-white fw-bold">Upload New Song</h4>
                <p className="text-white-50">Release a single track</p>
              </div>
            </Link>
          </div>

          <div className="col-md-4">
            <Link to={`/artist/add-album/${artist._id}`} className="card h-100 text-decoration-none border-0 shadow-lg bg-info bg-opacity-10 hover-lift">
              <div className="card-body text-center py-5">
                <div className="display-1 text-info mb-3">Album</div>
                <h4 className="text-white fw-bold">Create Album</h4>
                <p className="text-white-50">Upload full project with cover</p>
              </div>
            </Link>
          </div>

          <div className="col-md-4">
            <Link to={`/artist/my-music/${artist._id}`} className="card h-100 text-decoration-none border-0 shadow-lg bg-warning bg-opacity-10 hover-lift">
              <div className="card-body text-center py-5">
                <div className="display-1 text-warning mb-3">Music</div>
                <h4 className="text-white fw-bold">My Music</h4>
                <p className="text-white-50">View all your releases</p>
              </div>
            </Link>
          </div>
        </div>

        {/* Recent Songs with Play Button */}
        <div className="mt-5">
          <div className="card bg-dark border-secondary shadow">
            <div className="card-header bg-secondary bg-opacity-25">
              <h4 className="mb-0">Recent Songs</h4>
            </div>
            <div className="card-body p-0">
              {artist.songs?.length > 0 ? (
                <div className="list-group list-group-flush">
                  {artist.songs.slice(0, 6).map((song) => (
                    <div
                      key={song._id}
                      className="list-group-item bg-transparent text-white d-flex align-items-center py-3 px-4 border-secondary hover-bg"
                      style={{ cursor: 'pointer' }}
                      onClick={() => togglePlay(song._id, song.audioUrl)}
                    >
                      {/* Play Button */}
                      <button
                        className="btn btn-success btn-sm rounded-circle me-3 d-flex align-items-center justify-content-center shadow"
                        style={{ width: '40px', height: '40px' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePlay(song._id, song.audioUrl);
                        }}
                      >
                        {currentlyPlaying === song._id ? (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M6 4h4v16H6zM14 4h4v16h-4z"/>
                          </svg>
                        ) : (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M8 5v14l11-7z"/>
                          </svg>
                        )}
                      </button>

                      {/* Song Cover */}
                      <img
                        src={getImageUrl(song.coverUrl || song.image)}
                        alt={song.title}
                        className="me-3 flex-shrink-0"
                        style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: '8px' }}
                        onError={(e) => !e.target.src.includes('data:image') && (e.target.src = DEFAULT_SONG_COVER)}
                      />

                      {/* Song Info */}
                      <div className="flex-grow-1">
                        <strong className="d-block text-truncate" style={{ maxWidth: '320px' }}>
                          {song.title}
                        </strong>
                        <small className="text-white-50">
                          {song.duration || '3:30'}
                        </small>
                      </div>

                      {/* Streams */}
                      
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-5">
                  <p className="text-white-50 mb-4">No songs uploaded yet</p>
                  <Link to={`/artist/add-song/${artist._id}`} className="btn btn-success">
                    Upload Your First Song
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>
        {`
          .hover-bg:hover {
            background-color: rgba(255, 255, 255, 0.05) !important;
          }
          .hover-lift {
            transition: all 0.3s ease;
          }
          .hover-lift:hover {
            transform: translateY(-10px);
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5) !important;
          }
        `}
      </style>
    </div>
  );
};

export default ArtistDashboard;