// src/pages/PlaylistsPage.jsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Container, Typography, TextField, IconButton, Chip, Stack,
  Grid, Button, Skeleton, Pagination, Card, CardContent, CardActionArea
} from '@mui/material';
import {
  PlayArrow, MoreVert, Public, Lock, Add, Search as SearchIcon,
  Refresh, FilterList, Sort
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { usePlayer } from '../context/PlayerContext'; // For playing playlists
import { formatDistanceToNow } from 'date-fns';

const PlaylistsPage = () => {
  const navigate = useNavigate();
  const { playSong } = usePlayer();

  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);

  // Mock data (replace with real API later)
  useEffect(() => {
    setTimeout(() => {
      setPlaylists([
        { _id: '1', name: 'Today\'s Top Hits', songs: Array(25).fill(null), isPublic: true, createdAt: new Date() },
        { _id: '2', name: 'Chill Vibes', songs: Array(42).fill(null), isPublic: false, createdAt: new Date(Date.now() - 86400000 * 3) },
        { _id: '3', name: 'Workout Beast Mode', songs: Array(18).fill(null), isPublic: true, createdAt: new Date(Date.now() - 86400000 * 10) },
        { _id: '4', name: 'Lo-Fi Beats', songs: Array(150).fill(null), isPublic: true, createdAt: new Date(Date.now() - 86400000 * 30) },
        { _id: '5', name: 'Late Night Drives', songs: Array(33).fill(null), isPublic: true, createdAt: new Date(Date.now() - 86400000 * 7) },
        { _id: '6', name: 'Focus Flow', songs: Array(88).fill(null), isPublic: false, createdAt: new Date(Date.now() - 86400000 * 15) },
      ]);
      setLoading(false);
    }, 800);
  }, []);

  const handlePlayPlaylist = (playlist) => {
    // In real app: fetch songs and play first one
    console.log('Playing playlist:', playlist.name);
  };

  const getGradient = (index) => {
    const gradients = [
      'linear-gradient(135deg, #8E2DE2 0%, #4A00E0 100%)',
      'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
      'linear-gradient(135deg, #fc4a1a 0%, #f7b733 100%)',
      'linear-gradient(135deg, #ff6b6b 0%, #feca57 100%)',
      'linear-gradient(135deg, #48c6ef 0%, #6f86d6 100%)',
      'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    ];
    return gradients[index % gradients.length];
  };

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ pt: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <div>
            <Skeleton width={300} height={60} />
            <Skeleton width={200} height={30} sx={{ mt: 1 }} />
          </div>
          <Skeleton width={180} height={56} />
        </Box>
        <Grid container spacing={4}>
          {[...Array(12)].map((_, i) => (
            <Grid item key={i} xs={6} sm={4} md={3} lg={2}>
              <Skeleton variant="rectangular" height={0} sx={{ paddingTop: '100%', borderRadius: 2 }} />
              <Skeleton width="80%" sx={{ mt: 2 }} />
              <Skeleton width="60%" />
            </Grid>
          ))}
        </Grid>
      </Container>
    );
  }

  return (
    <Box sx={{ bgcolor: '#121212', minHeight: '100vh', color: 'white', pb: 12 }}>
      <Container maxWidth="xl" sx={{ pt: 6 }}>
        {/* Header */}
        <Box sx={{ mb: 6 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-end">
            <Box>
              <Typography variant="h3" fontWeight="900" sx={{ fontSize: { xs: '3rem', md: '5rem' } }}>
                Your Playlists
              </Typography>
              <Typography variant="body1" color="#b3b3b3" sx={{ mt: 1 }}>
                {playlists.length} playlists
              </Typography>
            </Box>
            <Button
              variant="contained"
              size="large"
              startIcon={<Add />}
              onClick={() => navigate('/create-playlist')}
              sx={{
                bgcolor: 'white',
                color: 'black',
                fontWeight: 'bold',
                borderRadius: 50,
                px: 4,
                py: 1.5,
                textTransform: 'none',
                fontSize: '1rem',
                '&:hover': { bgcolor: '#f0f0f0', transform: 'scale(1.05)' },
                transition: 'all 0.2s'
              }}
            >
              New Playlist
            </Button>
          </Stack>
        </Box>

        {/* Playlists Grid */}
        <Grid container spacing={{ xs: 2, sm: 3, lg: 4 }}>
          {playlists.map((playlist, index) => (
            <Grid item key={playlist._id} xs={6} sm={4} md={3} lg={2}>
              <Card
                sx={{
                  bgcolor: '#181818',
                  borderRadius: 2,
                  overflow: 'hidden',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  cursor: 'pointer',
                  '&:hover': {
                    bgcolor: '#282828',
                    transform: 'translateY(-8px)',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
                  },
                  '&:hover .play-button': {
                    opacity: 1,
                    transform: 'translateY(-8px)',
                  },
                  '&:hover .playlist-shadow': {
                    opacity: 1,
                  }
                }}
                onClick={() => navigate(`/playlist/${playlist._id}`)}
              >
                <CardActionArea>
                  <Box sx={{ position: 'relative', paddingTop: '100%' }}>
                    {/* Gradient Cover */}
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: getGradient(index),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Typography variant="h1" fontWeight="900" sx={{ fontSize: '4rem', opacity: 0.3 }}>
                        {playlist.name.charAt(0)}
                      </Typography>
                    </Box>

                    {/* Play Button Overlay */}
                    <IconButton
                      className="play-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlayPlaylist(playlist);
                      }}
                      sx={{
                        position: 'absolute',
                        right: 12,
                        bottom: 12,
                        width: 56,
                        height: 56,
                        bgcolor: '#1DB954',
                        color: 'black',
                        opacity: 0,
                        transform: 'translateY(8px)',
                        transition: 'all 0.33s cubic-bezier(0.3, 0, 0, 1)',
                        boxShadow: '0 8px 20px rgba(0,0,0,0.6)',
                        '&:hover': {
                          bgcolor: '#1ed760',
                          transform: 'translateY(-8px) scale(1.1) !important',
                        }
                      }}
                    >
                      <PlayArrow sx={{ fontSize: 32, ml: 0.5 }} />
                    </IconButton>

                    {/* Shadow under play button */}
                    <Box
                      className="playlist-shadow"
                      sx={{
                        position: 'absolute',
                        right: 8,
                        bottom: 8,
                        width: 64,
                        height: 64,
                        bgcolor: 'rgba(0,0,0,0.4)',
                        borderRadius: '50%',
                        filter: 'blur(20px)',
                        opacity: 0,
                        transition: 'opacity 0.33s'
                      }}
                    />
                  </Box>

                  <CardContent sx={{ p: 2 }}>
                    <Typography
                      variant="subtitle1"
                      fontWeight="bold"
                      noWrap
                      sx={{ mb: 0.5 }}
                    >
                      {playlist.name}
                    </Typography>
                    <Typography variant="body2" color="#b3b3b3" noWrap>
                      {playlist.songs.length} songs
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                      <Chip
                        icon={playlist.isPublic ? <Public fontSize="small" /> : <Lock fontSize="small" />}
                        label={playlist.isPublic ? 'Public' : 'Private'}
                        size="small"
                        sx={{
                          height: 24,
                          fontSize: '0.7rem',
                          bgcolor: playlist.isPublic ? 'rgba(29, 197, 99, 0.2)' : 'rgba(255,255,255,0.1)',
                          color: playlist.isPublic ? '#1DB954' : '#b3b3b3',
                          '& .MuiChip-icon': { fontSize: 14 }
                        }}
                      />
                      <Typography variant="caption" color="#b3b3b3">
                        {formatDistanceToNow(new Date(playlist.createdAt), { addSuffix: true })}
                      </Typography>
                    </Stack>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Empty State */}
        {playlists.length === 0 && !loading && (
          <Box sx={{ textAlign: 'center', py: 12 }}>
            <Typography variant="h5" color="#b3b3b3" gutterBottom>
              No playlists yet
            </Typography>
            <Typography variant="body1" color="#666" sx={{ mb: 4 }}>
              Create your first playlist to get started
            </Typography>
            <Button
              variant="contained"
              size="large"
              startIcon={<Add />}
              sx={{
                bgcolor: 'white',
                color: 'black',
                fontWeight: 'bold',
                borderRadius: 50,
                px: 5,
                py: 1.5,
                fontSize: '1.1rem',
                textTransform: 'none'
              }}
            >
              Create Playlist
            </Button>
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default PlaylistsPage;