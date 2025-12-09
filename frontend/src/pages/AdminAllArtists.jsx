// src/pages/AdminAllArtists.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './AdminAllArtists.css';

const AdminAllArtists = () => {
  const [artists, setArtists] = useState([]);
  const [filteredArtists, setFilteredArtists] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  useEffect(() => {
    const fetchArtists = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/artists`);
        const data = await res.json();

        if (data.success && data.artists) {
          const sorted = data.artists.sort((a, b) => a.name.localeCompare(b.name));
          setArtists(sorted);
          setFilteredArtists(sorted);
        } else {
          setError('No artists found');
        }
      } catch (err) {
        console.error('Failed to fetch artists:', err);
        setError('Server is offline');
      } finally {
        setLoading(false);
      }
    };

    fetchArtists();
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredArtists(artists);
      return;
    }
    const query = searchQuery.toLowerCase();
    const filtered = artists.filter(artist =>
      artist.name.toLowerCase().includes(query)
    );
    setFilteredArtists(filtered);
  }, [searchQuery, artists]);

  const getImageUrl = (imagePath) => {
    if (!imagePath || imagePath.trim() === '') {
      return 'https://via.placeholder.com/300/333/fff?text=No+Image';
    }
    
    let cleanPath = imagePath.trim();
    if (cleanPath.startsWith('/')) {
      cleanPath = cleanPath.slice(1);
    }
    
    return `${API_BASE_URL}/${cleanPath}`;
  };

  const goToArtistDetails = (id) => {
    navigate(`/admin/artist/${id}`);
  };

  return (
    <div className="all-artists-page">
      <header className="artists-header">
        <div className="header-content">
          {/* DASHBOARD BUTTON */}
          <Link to="/admin-dashboard" className="dashboard-btn">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
              <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/>
            </svg>
            Dashboard
          </Link>

          <h1>All Artists</h1>
          <span className="artist-count">
            {filteredArtists.length} artist{filteredArtists.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="header-actions">
          <Link to="/add-artist">
            <button className="add-artist-btn">
              Add Artist
            </button>
          </Link>
        </div>
      </header>

      <div className="search-container">
        <div className="search-wrapper">
          <svg className="search-icon" viewBox="0 0 24 24">
            <path fill="currentColor" d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
          </svg>
          <input
            type="text"
            placeholder="Search artists..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
            autoFocus
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="clear-search">
              ×
            </button>
          )}
        </div>
      </div>

      <main className="artists-content">
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading artists...</p>
          </div>
        ) : error ? (
          <div className="error-state">
            <h2>Connection Failed</h2>
            <p>{error}</p>
          </div>
        ) : filteredArtists.length === 0 ? (
          <div className="empty-state">
            {searchQuery ? (
              <>
                <h2>No artists found</h2>
                <p>Try a different search</p>
              </>
            ) : (
              <>
                <h2>No artists yet</h2>
                <p>Add your first one!</p>
                <Link to="/add-artist">
                  <button className="add-first-artist-btn">+ Add First Artist</button>
                </Link>
              </>
            )}
          </div>
        ) : (
          <div className="artists-grid">
            {filteredArtists.map((artist) => (
              <article
                key={artist._id}
                className="artist-card"
                onClick={() => goToArtistDetails(artist._id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && goToArtistDetails(artist._id)}
              >
                <div className="artist-image-wrapper">
                  <img
                    src={getImageUrl(artist.image)}
                    alt={artist.name}
                    className="artist-avatar"
                    loading="lazy"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/300/333/fff?text=No+Image';
                    }}
                  />
                  <div className="play-overlay">
                    <svg viewBox="0 0 24 24" width="48" height="48">
                      <path fill="currentColor" d="M8 5.14v14.72l11-7.36L8 5.14z"/>
                    </svg>
                  </div>
                </div>
                <div className="artist-info">
                  <p className="artist-name">{artist.name}</p>
                  <p className="song-count">
                    {artist.songs?.length || 0} songs
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminAllArtists;