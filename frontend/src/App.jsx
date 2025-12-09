// src/App.jsx
import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';

import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import AddArtist from './pages/AddArtist';
import AdminAllArtists from './pages/AdminAllArtists';
import AdminAddSong from './pages/AdminAddSong';
import AdminAddAlbum from './pages/AdminAddAlbum';
import AdminArtistDetails from './pages/AdminArtistDetails';
import AdminEditArtist from './pages/AdminEditArtist';
import AdminEditSong from './pages/AdminEditSong';

import ArtistDashboard from './pages/ArtistDashboard';
import ArtistAddSong from './pages/ArtistAddSong';
import ArtistAddAlbum from './pages/ArtistAddAlbum';
import ArtistMyMusic from './pages/ArtistMyMusic';
import CreateArtistProfile from './pages/CreateArtistProfile';
import UserCreatePlaylist from './pages/UserCreatePlaylist';
import ArtistDetail from './pages/UserArtistDetail';
import { PlayerProvider } from './components/Player'; 
import PlaylistsPage from './pages/PlaylistsPage';
import UserLibrary from './pages/UserLibrary'; 
import PlaylistDetailPage from './pages/PlaylistDetailPage';
import SearchOverlay from './components/SearchOverlay';
import SearchModal from './components/SearchModal';

// Create Search context to manage search state globally
export const SearchContext = React.createContext();

function App() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <PlayerProvider>
      <SearchContext.Provider value={{ isSearchOpen, setIsSearchOpen }}>
        <div className="App">
          {/* Search Modal - Rendered globally but controlled by state */}
          <SearchModal 
            isOpen={isSearchOpen} 
            onClose={() => setIsSearchOpen(false)} 
          />
          
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Admin Routes */}
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route path="/admin/all-artists" element={<AdminAllArtists />} />
            <Route path="/add-artist" element={<AddArtist />} />
            <Route path="/admin/artist/:id" element={<AdminArtistDetails />} />
            <Route path="/admin/add-song/:artistId" element={<AdminAddSong />} />
            <Route path="/admin/add-album/:artistId" element={<AdminAddAlbum />} />
            <Route path="/admin/edit-artist/:id" element={<AdminEditArtist />} />
            <Route path="/admin/edit-song/:id" element={<AdminEditSong />} />

            {/* Artist Routes */}
            <Route path="/artist/create-profile" element={<CreateArtistProfile />} />
            <Route path="/artist/dashboard" element={<ArtistDashboard />} />
            <Route path="/artist/add-song/:artistId" element={<ArtistAddSong />} />
            <Route path="/artist/add-album/:artistId" element={<ArtistAddAlbum />} />
            <Route path="/artist/my-music/:artistId" element={<ArtistMyMusic />} />

            {/* User Routes */}
            <Route path="/dashboard" element={<UserDashboard />} />
            <Route path="/artist/:id" element={<ArtistDetail />} />
            <Route path="/create-playlist" element={<UserCreatePlaylist />} />
            
            <Route path="/library" element={<UserLibrary />} />
            
            <Route path="/playlists" element={<PlaylistsPage />} />
            <Route path="/playlist/:id" element={<PlaylistDetailPage />} />

            {/* 404 */}
            <Route path="*" element={
              <div className="min-vh-100 d-flex align-items-center justify-content-center bg-black text-white">
                <div className="text-center">
                  <h1 className="display-1 fw-bold">404</h1>
                  <p className="fs-3">Page Not Found</p>
                  <a href="/dashboard" className="btn btn-success mt-4">Go to Dashboard</a>
                </div>
              </div>
            } />
          </Routes>
        </div>
      </SearchContext.Provider>
    </PlayerProvider>
  );
}

export default App;