// src/pages/UserArtistDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import 'bootstrap-icons/font/bootstrap-icons.css';
import Sidebar from '../components/Sidebar';
import { usePlayer } from '../context/PlayerContext'; // Global player
import './UserArtistDetail.css';

const DEFAULT_COVER = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMjIyIj48L3JlY3Q+PHBhdGggZD0iTTEyNSAxNTVsMzAgLTgwSDk1bDMwIDgweiIgZmlsbD0iI2Y1YzAyZCIvPjx0ZXh0IHg9IjUwJSIgeT0iNzAlIiBmb250LXNpemU9IjI4IiBmaWxsPSIjYWFhIj5Ob3QgQ292ZXI8L3RleHQ+PC9zdmc+';

function UserArtistDetail() {
  const { id } = useParams();
  const [artist, setArtist] = useState(null);
  const [songDurations, setSongDurations] = useState({});
  const [loading, setLoading] = useState(true);
  const [playlists, setPlaylists] = useState([]);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [selectedSongId, setSelectedSongId] = useState(null);
  const [likedSongs, setLikedSongs] = useState([]);
  const [showLikeNotification, setShowLikeNotification] = useState(false);
  const [likeNotificationMessage, setLikeNotificationMessage] = useState('');

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  // Global player state
  const { currentSong, isPlaying, playSong } = usePlayer();

  // ──────────────────────── HELPERS ────────────────────────
  const getImageUrl = (path) => {
    if (!path) return DEFAULT_COVER;
    if (typeof path !== 'string') return DEFAULT_COVER;
    if (path.startsWith('http')) return path;
    return `${API_URL}${path.startsWith('/') ? path : `/${path}`}`;
  };

  const getAudioUrl = (path) => {
    if (!path) return '';
    if (typeof path !== 'string') return '';
    if (path.startsWith('http')) return path;
    return `${API_URL}${path.startsWith('/') ? path : `/${path}`}`;
  };

  // Check if song is currently playing
  const isSongCurrentlyPlaying = (songId) => {
    return currentSong?._id === songId && isPlaying;
  };

  // ──────────────────────── LIKED SONGS ────────────────────────
  const fetchLikedSongs = async () => {
    try {
      const res = await fetch(`${API_URL}/api/liked-songs`, { credentials: 'include' });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        const songs = data.data.map(item => ({
          _id: item.song._id,
          title: item.song.title,
          artist: item.song.artist?.name || 'Unknown Artist',
          duration: item.song.duration || 0,
          album: item.song.album?.name || 'Single',
          coverUrl: item.song.coverUrl,
          audioUrl: item.song.audioUrl,
          addedAt: item.addedAt || new Date().toISOString()
        }));
        setLikedSongs(songs);
      }
    } catch (err) {
      console.error('Failed to fetch liked songs:', err);
    }
  };

  const isSongLiked = (songId) => likedSongs.some(s => s._id === songId);

  const handleToggleLike = async (song, e) => {
    e.stopPropagation();
    const liked = isSongLiked(song._id);

    try {
      if (liked) {
        await fetch(`${API_URL}/api/liked-songs/remove/${song._id}`, {
          method: 'DELETE',
          credentials: 'include'
        });
        setLikedSongs(prev => prev.filter(s => s._id !== song._id));
        showNotification(`Removed "${song.title}" from liked songs`, 'info');
      } else {
        await fetch(`${API_URL}/api/liked-songs/add`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ songId: song._id })
        });
        setLikedSongs(prev => [...prev, {
          _id: song._id,
          title: song.title || 'Unknown',
          artist: artist?.name || 'Unknown Artist',
          duration: song.duration || 0,
          album: song.album?.name || 'Single',
          coverUrl: song.coverUrl,
          audioUrl: song.audioUrl,
          addedAt: new Date().toISOString()
        }]);
        showNotification(`Added "${song.title}" to liked songs`, 'success');
      }
    } catch (err) {
      console.error('Like toggle failed:', err);
      showNotification(liked ? 'Removed (offline)' : 'Saved offline', 'warning');
    }
  };

  const showNotification = (msg, type = 'success') => {
    setLikeNotificationMessage(msg);
    setShowLikeNotification(true);
    setTimeout(() => setShowLikeNotification(false), 3000);
  };

  // ──────────────────────── PLAYLISTS ────────────────────────
  const fetchPlaylists = async () => {
    try {
      const res = await fetch(`${API_URL}/api/playlists/my`, { credentials: 'include' });
      const data = await res.json();
      if (data.success) setPlaylists(data.playlists || []);
    } catch (err) {
      console.error('Failed to fetch playlists:', err);
      setPlaylists([]);
    }
  };

  const openAddToPlaylist = (songId, e) => {
    e.stopPropagation();
    setSelectedSongId(songId);
    fetchPlaylists();
    setShowPlaylistModal(true);
  };

  const addToPlaylist = async (playlistId) => {
    try {
      const res = await fetch(`${API_URL}/api/playlists/${playlistId}/add-song`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ songId: selectedSongId })
      });

      if (res.ok) {
        setShowPlaylistModal(false);
        showNotification('Song added to playlist!');
      } else {
        showNotification('Failed to add song', 'error');
      }
    } catch (err) {
      showNotification('Error adding song', 'error');
    }
  };

  // ──────────────────────── PLAY SONG WITH QUEUE ────────────────────────
  const handlePlay = (song, index) => {
    if (!artist?.songs?.length) return;

    const queue = artist.songs.map(s => ({
      _id: s._id,
      title: s.title || 'Unknown Track',
      artist: artist.name,
      audioUrl: getAudioUrl(s.audioUrl),
      coverUrl: getImageUrl(s.coverUrl || artist.image),
    }));

    playSong(
      {
        _id: song._id,
        title: song.title || 'Unknown Track',
        artist: artist.name,
        audioUrl: getAudioUrl(song.audioUrl),
        coverUrl: getImageUrl(song.coverUrl || artist.image),
      },
      queue,
      index
    );
  };

  // ──────────────────────── EFFECTS ────────────────────────
  useEffect(() => {
    fetchLikedSongs();
  }, []);

  useEffect(() => {
    fetch(`${API_URL}/api/artists/${id}`, { credentials: 'include' })
      .then(r => r.json())
      .then(d => {
        if (d.success && d.artist) setArtist(d.artist);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  // Preload durations for display
  useEffect(() => {
    if (!artist?.songs?.length) return;

    artist.songs.forEach(song => {
      if (!song.audioUrl) return;
      const audio = new Audio(getAudioUrl(song.audioUrl));
      audio.addEventListener('loadedmetadata', () => {
        if (audio.duration && !isNaN(audio.duration)) {
          const m = Math.floor(audio.duration / 60);
          const s = Math.floor(audio.duration % 60).toString().padStart(2, '0');
          setSongDurations(prev => ({ ...prev, [song._id]: `${m}:${s}` }));
        }
      });
      audio.load();
    });
  }, [artist]);

  // Loading state
  if (loading || !artist) {
    return (
      <div className="d-flex min-vh-100 align-items-center justify-content-center bg-black text-white">
        <div className="spinner-border text-success" style={{ width: '4rem', height: '4rem' }} />
      </div>
    );
  }

  return (<div style={{ paddingBottom: currentSong ? '110px' : '20px' }}>
    <div className="d-flex min-vh-100 bg-black text-white">
      <Sidebar />

      <div
        className="flex-grow-1 overflow-auto"
        style={{ paddingBottom: currentSong ? '110px' : '32px' }} // Space for global player
      >
        {/* Artist Header */}
        <div className="bg-gradient-to-br from-success to-black/90 py-5">
          <div className="container">
            <div className="row align-items-end g-4">
              <div className="col-auto">
                <img
                  src={getImageUrl(artist.image)}
                  alt={artist.name}
                  className="rounded-circle shadow-4"
                  style={{ width: '240px', height: '240px', objectFit: 'cover' }}
                  onError={e => e.target.src = DEFAULT_COVER}
                />
              </div>
              <div className="col">
                <p className="text-uppercase fw-bold text-white-50 mb-2">Artist</p>
                <h1 className="display-1 fw-bold">{artist.name}</h1>
                <p className="fs-4 text-white-50">
                  {artist.songs.length} song{artist.songs.length !== 1 ? 's' : ''} • {likedSongs.length} liked
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="container py-5">
          <button
            onClick={() => artist.songs.length > 0 && handlePlay(artist.songs[0], 0)}
            className="btn btn-success btn-lg rounded-pill px-5 mb-5 shadow-lg"
            disabled={artist.songs.length === 0}
          >
            Play
          </button>

          <h2 className="fs-3 fw-bold mb-4">Popular</h2>

          {artist.songs.length > 0 ? (
            artist.songs.map((song, i) => {
              const isLiked = isSongLiked(song._id);
              const isActive = isSongCurrentlyPlaying(song._id);

              return (
                <div
                  key={song._id || i}
                  className="d-flex align-items-center p-3 rounded-4 mb-2 hover-bg-white-10 transition-all song-row"
                  style={{ cursor: 'pointer' }}
                  onClick={() => handlePlay(song, i)}
                >
                  <span className="me-4 text-white-50" style={{ minWidth: '32px' }}>
                    {isActive ? <i className="bi bi-soundwave text-success fs-4"></i> : i + 1}
                  </span>

                  <img
                    src={getImageUrl(song.coverUrl || artist.image)}
                    width={56}
                    height={56}
                    className="rounded me-3 shadow"
                    alt={song.title}
                    onError={e => e.target.src = DEFAULT_COVER}
                  />

                  <div className="flex-grow-1">
                    <div className={`fw-bold ${isActive ? 'text-success' : 'text-white'}`}>
                      {song.title || `Song ${i + 1}`}
                      {isLiked && <i className="bi bi-heart-fill text-danger ms-2" style={{ fontSize: '0.8rem' }}></i>}
                    </div>
                    <small className="text-white-50">{song.album?.name || 'Single'}</small>
                  </div>

                  <button
                    onClick={(e) => handleToggleLike(song, e)}
                    className={`btn btn-sm me-3 ${isLiked ? 'btn-danger' : 'btn-outline-light'}`}
                    title={isLiked ? "Remove from liked songs" : "Add to liked songs"}
                  >
                    <i className={`bi ${isLiked ? 'bi-heart-fill' : 'bi-heart'}`}></i>
                  </button>

                  <button
                    onClick={(e) => openAddToPlaylist(song._id, e)}
                    className="btn btn-outline-light btn-sm me-3"
                    title="Add to playlist"
                  >
                    <i className="bi bi-plus-lg"></i>
                  </button>

                  <span className="text-white-50 me-4">{songDurations[song._id] || '--:--'}</span>

                  {isActive ? (
                    <i className="bi bi-pause-fill text-success fs-3"></i>
                  ) : (
                    <i className="bi bi-play-fill text-white fs-4 play-icon-hover"></i>
                  )}
                </div>
              );
            })
          ) : (
            <div className="text-center py-5">
              <i className="bi bi-music-note-beamed fs-1 text-white-50"></i>
              <p className="text-white-50 mt-3">No songs available for this artist</p>
            </div>
          )}
        </div>
      </div>

      {/* Like Notification */}
      {showLikeNotification && (
        <div className="position-fixed bottom-4 end-4" style={{ zIndex: 9999 }}>
          <div className="alert alert-success shadow-lg d-flex align-items-center gap-2 like-notification" role="alert">
            <i className="bi bi-check-circle-fill"></i>
            <div>{likeNotificationMessage}</div>
          </div>
        </div>
      )}

      {/* Add to Playlist Modal */}
      {showPlaylistModal && (
        <div
          className="position-fixed inset-0 d-flex align-items-center justify-content-center"
          style={{ background: 'rgba(0,0,0,0.85)', zIndex: 9998 }}
          onClick={() => setShowPlaylistModal(false)}
        >
          <div
            className="bg-dark p-4 rounded-3"
            style={{ width: '420px', maxHeight: '80vh' }}
            onClick={e => e.stopPropagation()}
          >
            <h5 className="mb-4 text-white">Add to Playlist</h5>

            {playlists.length === 0 ? (
              <p className="text-white-50 mb-4">No playlists yet. Create one first!</p>
            ) : (
              <div className="overflow-y-auto" style={{ maxHeight: '50vh' }}>
                {playlists.map(pl => (
                  <button
                    key={pl._id}
                    onClick={() => addToPlaylist(pl._id)}
                    className="w-100 text-start btn btn-outline-secondary text-white border-secondary hover-bg-white-10 py-3 mb-2 rounded"
                  >
                    <div className="fw-bold">{pl.name}</div>
                    <small className="text-white-50">{pl.songs?.length || 0} songs</small>
                  </button>
                ))}
              </div>
            )}

            <button
              onClick={() => setShowPlaylistModal(false)}
              className="btn btn-secondary w-100 mt-3"
            >
              Close
            </button>
          </div>
        </div>
      )}
</div>
      {/* Global Player Bar is rendered by PlayerProvider — NO NEED to render here */}
    </div>
  );
}

export default UserArtistDetail;