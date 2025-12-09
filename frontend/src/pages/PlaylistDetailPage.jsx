// src/pages/PlaylistDetailPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Stack, IconButton, Chip, Divider,
  List, ListItem, ListItemText, ListItemAvatar, Avatar, Button, Grid,
  Dialog, DialogContent, DialogActions
} from '@mui/material';
import {
  PlayArrow, Pause, Favorite, FavoriteBorder, MoreVert,
  Public, Lock, AccessTime, MusicNote, Add, Close
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import Sidebar from '../components/Sidebar';
import { usePlayer } from '../context/PlayerContext';

const API_URL = 'http://localhost:4000/api';

const PlaylistDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playSong, currentSong, isPlaying } = usePlayer();

  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [likedSongs, setLikedSongs] = useState([]);
  const [coverModalOpen, setCoverModalOpen] = useState(false);
  const [selectedCover, setSelectedCover] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('likedSongs');
    if (saved) setLikedSongs(JSON.parse(saved));
  }, []);

  useEffect(() => {
    const fetchPlaylist = async () => {
      try {
        const res = await fetch(`${API_URL}/playlists/${id}`);
        const data = await res.json();
        if (data.success) {
          setPlaylist(data.playlist);
        }
      } catch (err) {
        console.error(err);
        setPlaylist({
          _id: id,
          name: 'Chill Vibes Forever',
          description: 'Perfect for late nights and deep thoughts',
          cover: null,
          isPublic: true,
          songs: [
            { _id: '1', title: 'Midnight City', artist: { name: 'M83' }, duration: 245, coverUrl: 'https://i.imgur.com/4z2Z1.jpg' },
            { _id: '2', title: 'Electric Feel', artist: { name: 'MGMT' }, duration: 228, coverUrl: 'https://i.imgur.com/8z2Z2.jpg' },
            { _id: '3', title: 'Time to Pretend', artist: { name: 'MGMT' }, duration: 264, coverUrl: null },
            { _id: '4', title: 'Kids', artist: { name: 'MGMT' }, duration: 302, coverUrl: 'https://i.imgur.com/6z6Z6.jpg' },
          ],
          totalDuration: 1039,
          createdAt: new Date().toISOString()
        });
      } finally {
        setLoading(false);
      }
    };
    fetchPlaylist();
  }, [id]);

  const handlePlaySong = (song, index) => {
    const queue = playlist.songs.map(s => ({
      _id: s._id,
      title: s.title,
      artist: s.artist?.name || 'Unknown Artist',
      audioUrl: `http://localhost:4000${s.audioUrl || '/demo.mp3'}`,
      coverUrl: s.coverUrl || playlist.cover || null,
    }));

    playSong(
      {
        _id: song._id,
        title: song.title,
        artist: song.artist?.name || 'Unknown Artist',
        audioUrl: `http://localhost:4000${song.audioUrl || '/demo.mp3'}`,
        coverUrl: song.coverUrl || playlist.cover || null,
      },
      queue,
      index
    );
  };

  const handlePlayAll = () => {
    if (!playlist?.songs?.length) return;
    handlePlaySong(playlist.songs[0], 0);
  };

  const toggleLike = (song) => {
    const updated = likedSongs.some(s => s._id === song._id)
      ? likedSongs.filter(s => s._id !== song._id)
      : [...likedSongs, song];
    setLikedSongs(updated);
    localStorage.setItem('likedSongs', JSON.stringify(updated));
  };

  const isLiked = (songId) => likedSongs.some(s => s._id === songId);
  const isCurrent = (songId) => currentSong?._id === songId;

  const openCover = (coverUrl) => {
    if (coverUrl) {
      setSelectedCover(coverUrl);
      setCoverModalOpen(true);
    }
  };

  const getGradient = () => {
    const gradients = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    ];
    return gradients[playlist?.name.length % gradients.length] || gradients[0];
  };

  if (loading || !playlist) {
    return (
      <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#121212' }}>
        <Sidebar />
        <Box sx={{ flex: 1, p: 4 }}>
          <Box sx={{ height: 340, bgcolor: '#282828', borderRadius: 2, mb: 4 }} />
          <Box sx={{ bgcolor: '#181818', borderRadius: 2, p: 4 }}>
            {[...Array(6)].map((_, i) => (
              <Box key={i} sx={{ py: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ width: 40, height: 40, bgcolor: '#333', borderRadius: 1 }} />
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ height: 20, bgcolor: '#333', borderRadius: 1, width: '60%' }} />
                    <Box sx={{ height: 16, bgcolor: '#222', borderRadius: 1, width: '40%', mt: 1 }} />
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#121212', color: 'white' }}>
      <Sidebar />

      <Box sx={{ flex: 1, overflowY: 'auto', pb: currentSong ? 16 : 8 }}>
        {/* Gradient Header */}
        <Box sx={{ background: getGradient(), pt: 12, pb: 8, px: { xs: 3, md: 6 } }}>
          <Container maxWidth="xl">
            <Grid container spacing={4} alignItems="flex-end">
              <Grid item>
                <Box
                  sx={{
                    width: { xs: 180, sm: 240 },
                    height: { xs: 180, sm: 240 },
                    bgcolor: '#282828',
                    borderRadius: 2,
                    boxShadow: '0 16px 40px rgba(0,0,0,0.8)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: { xs: '4rem', sm: '6rem' },
                    fontWeight: 900,
                    color: 'rgba(255,255,255,0.3)'
                  }}
                >
                  {playlist.name.charAt(0)}
                </Box>
              </Grid>
              <Grid item xs>
                <Typography variant="h2" fontWeight="900" sx={{ fontSize: { xs: '3rem', md: '5rem' } }}>
                  {playlist.name}
                </Typography>
                {playlist.description && (
                  <Typography variant="body1" color="#b3b3b3" sx={{ mt: 2, fontSize: '1.1rem' }}>
                    {playlist.description}
                  </Typography>
                )}
                <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 3 }}>
                  <Chip
                    icon={playlist.isPublic ? <Public /> : <Lock />}
                    label={playlist.isPublic ? 'Public' : 'Private'}
                    size="small"
                    sx={{ bgcolor: 'rgba(255,255,255,0.1)', color: '#fff' }}
                  />
                  <Typography variant="body2" color="#b3b3b3">
                    {playlist.songs?.length || 0} songs • {formatDistanceToNow(new Date(playlist.createdAt), { addSuffix: true })}
                  </Typography>
                </Stack>
              </Grid>
            </Grid>
          </Container>
        </Box>

        {/* Play Button */}
        <Box sx={{ bgcolor: '#121212', py: 4, position: 'sticky', top: 0, zIndex: 10 }}>
          <Container maxWidth="xl">
            <Stack direction="row" spacing={3} alignItems="center">
              <IconButton
                onClick={handlePlayAll}
                sx={{
                  width: 64,
                  height: 64,
                  bgcolor: '#1DB954',
                  color: 'black',
                  '&:hover': { bgcolor: '#1ed760', transform: 'scale(1.05)' },
                  boxShadow: '0 8px 20px rgba(0,0,0,0.6)'
                }}
              >
                <PlayArrow sx={{ fontSize: 36 }} />
              </IconButton>
            </Stack>
          </Container>
        </Box>

        {/* Songs List */}
        <Box sx={{ bgcolor: '#121212' }}>
          <Container maxWidth="xl">
            <List sx={{ py: 0 }}>
              {playlist.songs.map((song, index) => {
                const cover = song.coverUrl || playlist.cover;
                const liked = isLiked(song._id);
                const active = isCurrent(song._id);

                return (
                  <ListItem
                    key={song._id}
                    secondaryAction={
                      <Stack direction="row" spacing={1}>
                        <IconButton onClick={() => toggleLike(song)}>
                          {liked ? <Favorite color="error" /> : <FavoriteBorder />}
                        </IconButton>
                        <Typography variant="body2" color="#b3b3b3" sx={{ minWidth: 50, textAlign: 'right' }}>
                          {formatDuration(song.duration)}
                        </Typography>
                      </Stack>
                    }
                    sx={{
                      py: 2,
                      px: 3,
                      borderRadius: 1,
                      bgcolor: active ? 'rgba(29, 185, 84, 0.2)' : 'transparent',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
                      cursor: 'pointer'
                    }}
                    onClick={() => handlePlaySong(song, index)}
                  >
                    <ListItemAvatar>
                      <Avatar
                        src={cover}
                        variant="rounded"
                        sx={{
                          width: 48,
                          height: 48,
                          cursor: cover ? 'zoom-in' : 'default',
                          transition: 'transform 0.2s',
                          '&:hover': cover ? { transform: 'scale(1.1)' } : {}
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (cover) openCover(cover);
                        }}
                      >
                        {active && isPlaying ? <Pause /> : index + 1}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Typography fontWeight={active ? 'bold' : 'medium'} color={active ? '#1ed760' : 'white'}>
                          {song.title}
                        </Typography>
                      }
                      secondary={
                        <Typography variant="body2" color="#b3b3b3">
                          {song.artist?.name || 'Unknown Artist'}
                        </Typography>
                      }
                    />
                  </ListItem>
                );
              })}
            </List>
          </Container>
        </Box>
      </Box>

      {/* Cover Modal */}
      <Dialog
        open={coverModalOpen}
        onClose={() => setCoverModalOpen(false)}
        maxWidth="md"
        PaperProps={{ sx: { bgcolor: 'transparent', boxShadow: 'none' } }}
      >
        <DialogContent sx={{ p: 0, position: 'relative' }}>
          <img
            src={selectedCover}
            alt="Song cover"
            style={{
              width: '100%',
              maxHeight: '90vh',
              objectFit: 'contain',
              borderRadius: 12
            }}
          />
          <IconButton
            onClick={() => setCoverModalOpen(false)}
            sx={{
              position: 'absolute',
              top: 16,
              right: 16,
              bgcolor: 'rgba(0,0,0,0.7)',
              color: 'white',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.9)' }
            }}
          >
            <Close />
          </IconButton>
        </DialogContent>
      </Dialog>

      {/* Global Player Bar appears automatically */}
    </Box>
  );
};

const formatDuration = (seconds) => {
  if (!seconds) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

export default PlaylistDetailPage;