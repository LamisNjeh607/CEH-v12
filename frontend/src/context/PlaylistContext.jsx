// src/context/PlaylistContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';

const PlaylistContext = createContext();

export const usePlaylist = () => useContext(PlaylistContext);

export const PlaylistProvider = ({ children }) => {
  // Load playlists from localStorage on initial render
  const [playlists, setPlaylists] = useState(() => {
    const savedPlaylists = localStorage.getItem('userPlaylists');
    return savedPlaylists ? JSON.parse(savedPlaylists) : [];
  });

  // Save playlists to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('userPlaylists', JSON.stringify(playlists));
  }, [playlists]);

  const createPlaylist = (playlistData) => {
    const newPlaylist = {
      id: Date.now(), // Unique ID based on timestamp
      name: playlistData.name,
      description: playlistData.description || '',
      image: playlistData.image || getDefaultPlaylistImage(),
      songCount: 0,
      createdBy: 'You',
      isPublic: playlistData.isPublic || false,
      songs: [], // Array to hold songs in the playlist
      createdAt: new Date().toISOString()
    };
    
    setPlaylists(prev => [newPlaylist, ...prev]);
    return newPlaylist;
  };

  const deletePlaylist = (playlistId) => {
    setPlaylists(prev => prev.filter(playlist => playlist.id !== playlistId));
  };

  const updatePlaylist = (playlistId, updates) => {
    setPlaylists(prev => 
      prev.map(playlist => 
        playlist.id === playlistId ? { ...playlist, ...updates } : playlist
      )
    );
  };

  const addSongToPlaylist = (playlistId, song) => {
    setPlaylists(prev =>
      prev.map(playlist => {
        if (playlist.id === playlistId) {
          // Check if song already exists in playlist
          const songExists = playlist.songs?.some(s => s.id === song.id);
          if (!songExists) {
            return {
              ...playlist,
              songs: [...(playlist.songs || []), song],
              songCount: (playlist.songCount || 0) + 1
            };
          }
        }
        return playlist;
      })
    );
  };

  const removeSongFromPlaylist = (playlistId, songId) => {
    setPlaylists(prev =>
      prev.map(playlist => {
        if (playlist.id === playlistId) {
          return {
            ...playlist,
            songs: playlist.songs?.filter(song => song.id !== songId) || [],
            songCount: Math.max(0, (playlist.songCount || 1) - 1)
          };
        }
        return playlist;
      })
    );
  };

  // Helper function for default playlist images
  const getDefaultPlaylistImage = () => {
    const colors = [
      'linear-gradient(135deg, #FF6B6B, #FF8E53)',
      'linear-gradient(135deg, #4ECDC4, #44A08D)',
      'linear-gradient(135deg, #A8E6CF, #56CCF2)',
      'linear-gradient(135deg, #FFD93D, #FF6B6B)',
      'linear-gradient(135deg, #6A11CB, #2575FC)',
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  return (
    <PlaylistContext.Provider value={{
      playlists,
      createPlaylist,
      deletePlaylist,
      updatePlaylist,
      addSongToPlaylist,
      removeSongFromPlaylist
    }}>
      {children}
    </PlaylistContext.Provider>
  );
};