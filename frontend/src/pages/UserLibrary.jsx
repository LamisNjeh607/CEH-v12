// src/pages/UserLibrary.jsx
import React, { useState, useEffect, useRef } from 'react';
import {
  Container, Typography, Box, Card, CardContent, CardMedia,
  Button, Tabs, Tab, IconButton, CircularProgress, List,
  ListItem, ListItemText
} from '@mui/material';
import {
  LibraryMusic, Favorite, Album, Add, Delete, MusicNote
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { usePlayer } from '../context/PlayerContext'; // Only this one!
import './UserLibrary.css';

const UserLibrary = () => {
  const [tabValue, setTabValue] = useState(0);
  const [playlists, setPlaylists] = useState([]);
  const [likedSongs, setLikedSongs] = useState([]);
  const [loadingPlaylists, setLoadingPlaylists] = useState(false);
  const [loadingLiked, setLoadingLiked] = useState(true);

  const navigate = useNavigate();
  const { playSong, currentSong, isPlaying } = usePlayer(); // Global player

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
  const durationCache = useRef(new Map());

  // ──────────────────────── URL HELPERS ────────────────────────
  const getCoverUrl = (cover) => {
    if (!cover) return 'https://via.placeholder.com/56';
    if (cover.startsWith('http')) return cover;
    return `${API_URL}${cover.startsWith('/') ? cover : `/${cover}`}`;
  };

  const getAudioUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return `${API_URL}${path.startsWith('/') ? path : `/${path}`}`;
  };

  // ──────────────────────── FETCH LIKED SONGS ────────────────────────
  const fetchLikedSongs = async () => {
    setLoadingLiked(true);
    try {
      const res = await fetch(`${API_URL}/api/liked-songs`, { credentials: 'include' });
      const data = await res.json();

      if (data.success && Array.isArray(data.data)) {
        const songs = data.data.map(item => ({
          _id: item.song._id,
          title: item.song.title || 'Unknown Track',
          artist: item.song.artist?.name || 'Unknown Artist',
          duration: item.song.duration || 0,
          album: item.song.album?.name || 'Single',
          coverUrl: getCoverUrl(item.song.coverUrl),
          audioUrl: getAudioUrl(item.song.audioUrl),
        }));
        setLikedSongs(songs);
      }
    } catch (err) {
      console.error('Failed to load liked songs:', err);
    } finally {
      setLoadingLiked(false);
    }
  };

  // Duration cache (for display only)
  const getRealDuration = async (audioUrl) => {
    const fullUrl = getAudioUrl(audioUrl);
    if (durationCache.current.has(fullUrl)) return durationCache.current.get(fullUrl);

    return new Promise((resolve) => {
      const audio = new Audio(fullUrl);
      const onLoaded = () => {
        const dur = Math.round(audio.duration || 0);
        durationCache.current.set(fullUrl, dur);
        audio.removeEventListener('loadedmetadata', onLoaded);
        resolve(dur);
      };
      audio.addEventListener('loadedmetadata', onLoaded);
      audio.addEventListener('error', () => resolve(0));
      audio.preload = 'metadata';
      audio.src = fullUrl;
    });
  };

  useEffect(() => {
    if (likedSongs.length > 0) {
      likedSongs.forEach(async (song) => {
        if ((!song.duration || song.duration === 0) && song.audioUrl) {
          const realDur = await getRealDuration(song.audioUrl);
          setLikedSongs(prev => prev.map(s =>
            s._id === song._id ? { ...s, duration: realDur } : s
          ));
        }
      });
    }
  }, [likedSongs.length]);

  // ──────────────────────── FETCH PLAYLISTS ────────────────────────
  const fetchPlaylists = async () => {
    setLoadingPlaylists(true);
    try {
      const res = await fetch(`${API_URL}/api/playlists/my`, { credentials: 'include' });
      const data = await res.json();
      setPlaylists(data.success ? data.playlists || [] : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPlaylists(false);
    }
  };

  useEffect(() => {
    if (tabValue === 0) fetchLikedSongs();
    if (tabValue === 2) fetchPlaylists();
  }, [tabValue]);

  // ──────────────────────── PLAY SONGS ────────────────────────
  const handlePlaySong = (song, index = null) => {
    const idx = index ?? likedSongs.findIndex(s => s._id === song._id);
    const queue = likedSongs.map(s => ({
      ...s,
      title: s.title,
      artist: s.artist,
      audioUrl: s.audioUrl,
      coverUrl: s.coverUrl,
    }));

    playSong(
      {
        _id: song._id,
        title: song.title,
        artist: song.artist,
        audioUrl: song.audioUrl,
        coverUrl: song.coverUrl,
      },
      queue,
      idx >= 0 ? idx : 0
    );
  };

  const handlePlayPlaylistSong = (playlist, songIndex = 0) => {
    const song = playlist.songs?.[songIndex];
    if (!song) return;

    const queue = (playlist.songs || []).map(s => ({
      _id: s._id,
      title: s.title || 'Unknown Track',
      artist: s.artist?.name || 'Unknown Artist',
      audioUrl: getAudioUrl(s.audioUrl),
      coverUrl: getCoverUrl(s.coverUrl || playlist.cover),
    }));

    playSong(
      {
        _id: song._id,
        title: song.title || 'Unknown Track',
        artist: song.artist?.name || 'Unknown Artist',
        audioUrl: getAudioUrl(song.audioUrl),
        coverUrl: getCoverUrl(song.coverUrl || playlist.cover),
      },
      queue,
      songIndex
    );
  };

  const handleRemoveLikedSong = async (songId, e) => {
    e.stopPropagation();
    if (!confirm('Remove from Liked Songs?')) return;

    try {
      await fetch(`${API_URL}/api/liked-songs/remove/${songId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      setLikedSongs(prev => prev.filter(s => s._id !== songId));
    } catch (err) {
      alert('Failed to remove');
    }
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '--:--';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // ──────────────────────── RENDER ────────────────────────
  return (
    <Box className="library-root">
      <Sidebar />

      {/* Main content with padding so it doesn't go under the player */}
      <Box
        className="library-main"
        sx={{
          paddingBottom: currentSong ? '110px' : '32px',
          minHeight: '100vh'
        }}
      >
        <Box className={`library-bg ${tabValue === 0 ? 'liked-bg' : ''}`}>
          <Container maxWidth="xl" sx={{ pt: 8 }}>
            <Typography variant="h3" className="library-title">
              <LibraryMusic sx={{ mr: 2 }} /> Your Library
            </Typography>

            <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)} className="library-tabs">
              <Tab label="Liked Songs" />
              <Tab label="Albums" />
              <Tab label="Playlists" />
            </Tabs>

            {/* Liked Songs Tab */}
            {tabValue === 0 && (
              <Box sx={{ mt: 8 }}>
                {loadingLiked ? (
                  <Box textAlign="center" py={10}>
                    <CircularProgress size={80} sx={{ color: '#1DB954' }} />
                  </Box>
                ) : likedSongs.length === 0 ? (
                  <Box textAlign="center" py={10}>
                    <Favorite sx={{ fontSize: 120, color: '#666', mb: 3 }} />
                    <Typography variant="h4" color="#b3b3b3">No liked songs yet</Typography>
                  </Box>
                ) : (
                  <>
                    <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 4, mb: 6 }}>
                      <Favorite sx={{ fontSize: 140, color: 'white' }} />
                      <Box>
                        <Typography variant="caption" color="text.secondary">PLAYLIST</Typography>
                        <Typography variant="h1" fontWeight={900}>Liked Songs</Typography>
                        <Typography color="text.secondary">{likedSongs.length} songs</Typography>
                      </Box>
                    </Box>

                    <IconButton
                      onClick={() => likedSongs[0] && handlePlaySong(likedSongs[0], 0)}
                      sx={{ background: '#1ed760', color: 'black', width: 80, height: 80, mb: 6, '&:hover': { background: '#1fdf64' } }}
                    >
                      <i className="bi bi-play-fill" style={{ fontSize: 40 }}></i>
                    </IconButton>

                    <List>
                      {likedSongs.map((song, i) => {
                        const isCurrent = currentSong?._id === song._id;
                        return (
                          <ListItem
                            key={song._id}
                            onClick={() => handlePlaySong(song, i)}
                            sx={{
                              borderRadius: 2,
                              mb: 1,
                              px: 3,
                              py: 2,
                              bgcolor: isCurrent ? 'rgba(29, 185, 84, 0.2)' : 'transparent',
                              cursor: 'pointer',
                              '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' }
                            }}
                          >
                            <Box sx={{ width: 40, textAlign: 'center', mr: 2 }}>
                              {isCurrent && isPlaying ? (
                                <i className="bi bi-soundwave text-success fs-4"></i>
                              ) : (
                                <Typography color="text.secondary">{i + 1}</Typography>
                              )}
                            </Box>

                            <CardMedia component="img" image={song.coverUrl} sx={{ width: 48, height: 48, borderRadius: 1, mr: 3 }} />

                            <ListItemText
                              primary={<Typography fontWeight={isCurrent ? 'bold' : 'medium'} color={isCurrent ? '#1ed760' : 'white'}>{song.title}</Typography>}
                              secondary={<Typography variant="body2" color="text.secondary">{song.artist}</Typography>}
                              sx={{ flexGrow: 1 }}
                            />

                            <Typography color="text.secondary" sx={{ minWidth: 50, mr: 4 }}>
                              {formatTime(song.duration)}
                            </Typography>

                            <IconButton onClick={(e) => handleRemoveLikedSong(song._id, e)}>
                              <Delete />
                            </IconButton>
                          </ListItem>
                        );
                      })}
                    </List>
                  </>
                )}
              </Box>
            )}

            {/* Playlists Tab */}
            {tabValue === 2 && (
              <Box sx={{ mt: 8 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 6 }}>
                  <Typography variant="h3" fontWeight={900}>Your Playlists</Typography>
                  <Button startIcon={<Add />} onClick={() => navigate('/create-playlist')}>Create New</Button>
                </Box>

                {loadingPlaylists ? (
                  <Box textAlign="center" py={10}><CircularProgress size={80} sx={{ color: '#1DB954' }} /></Box>
                ) : playlists.length === 0 ? (
                  <Box textAlign="center" py={10}>
                    <LibraryMusic sx={{ fontSize: 120, color: '#666', mb: 3 }} />
                    <Typography variant="h4" color="#b3b3b3">No playlists yet</Typography>
                  </Box>
                ) : (
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 3 }}>
                    {playlists.map(pl => (
                      <Card key={pl._id} onClick={() => navigate(`/playlist/${pl._id}`)} sx={{ cursor: 'pointer' }}>
                        <Box sx={{ position: 'relative' }}>
                          {pl.cover ? (
                            <CardMedia component="img" image={getCoverUrl(pl.cover)} sx={{ height: 200, objectFit: 'cover' }} />
                          ) : (
                            <Box sx={{ height: 200, bgcolor: '#282828', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <MusicNote sx={{ fontSize: 60, color: '#666' }} />
                            </Box>
                          )}
                          <IconButton
                            onClick={(e) => { e.stopPropagation(); pl.songs?.length && handlePlayPlaylistSong(pl, 0); }}
                            sx={{ position: 'absolute', bottom: 8, right: 8, bgcolor: '#1ed760', color: 'black', '&:hover': { bgcolor: '#1fdf64' } }}
                          >
                            <i className="bi bi-play-fill" style={{ fontSize: 24 }}></i>
                          </IconButton>
                        </Box>
                        <CardContent>
                          <Typography fontWeight="bold">{pl.name}</Typography>
                          <Typography variant="body2" color="text.secondary">{pl.songs?.length || 0} songs</Typography>
                        </CardContent>
                      </Card>
                    ))}
                  </Box>
                )}
              </Box>
            )}

            {/* Albums Tab */}
            {tabValue === 1 && (
              <Box textAlign="center" py={10}>
                <Album sx={{ fontSize: 120, color: '#666' }} />
                <Typography variant="h4" color="#b3b3b3" mt={3}>No albums yet</Typography>
              </Box>
            )}
          </Container>
        </Box>
      </Box>

      {/* DO NOT RENDER PLAYER BAR HERE — IT'S RENDERED GLOBALLY IN PlayerProvider */}
    </Box>
  );
};

export default UserLibrary;