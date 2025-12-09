// src/pages/UserDashboard.jsx
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap-icons/font/bootstrap-icons.css';
import Sidebar from '../components/Sidebar';
import { usePlayer } from '../context/PlayerContext'; // Updated to global context

const DEFAULT_ARTIST_COVER =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMjIyIj48L3JlY3Q+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iNDAiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiPkFydGlzdDwvdGV4dD48L3N2Zz4=';

function UserDashboard() {
  const [artists, setArtists] = useState([]);
  const [searchResults, setSearchResults] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'artists', 'songs', 'albums'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const searchInputRef = useRef(null);

  // Global player from context
  const { currentSong, playSong } = usePlayer();

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  const getImageUrl = useCallback(
    (path) => {
      if (!path) return DEFAULT_ARTIST_COVER;
      if (path.startsWith('http')) return path;
      return `${API_URL}${path.startsWith('/') ? '' : '/'}${path}`;
    },
    [API_URL]
  );

  const getAudioUrl = useCallback(
    (path) => {
      if (!path) return '';
      if (path.startsWith('http')) return path;
      return `${API_URL}${path.startsWith('/') ? '' : '/'}${path}`;
    },
    [API_URL]
  );

  // Fetch artists
  useEffect(() => {
    let mounted = true;

    fetch(`${API_URL}/api/artists`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch artists');
        return res.json();
      })
      .then((data) => {
        if (!mounted) return;
        if (data.success && Array.isArray(data.artists)) {
          setArtists([...data.artists].sort(() => Math.random() - 0.5));
        } else {
          setError('Invalid data received');
        }
      })
      .catch((err) => {
        if (mounted) {
          console.error('Error fetching artists:', err);
          setError('Failed to load artists');
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [API_URL]);

  // Search function
  const handleSearch = useCallback(async (e) => {
    e?.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }

    setSearchLoading(true);
    try {
      // You can create a search endpoint in your backend
      const response = await fetch(`${API_URL}/api/search?q=${encodeURIComponent(searchQuery)}`);
      if (!response.ok) throw new Error('Search failed');
      
      const data = await response.json();
      
      if (data.success) {
        setSearchResults(data.results);
      } else {
        // If no search endpoint, filter locally
        filterLocalData(searchQuery);
      }
    } catch (error) {
      console.error('Search error:', error);
      // Fallback to local filtering if API fails
      filterLocalData(searchQuery);
    } finally {
      setSearchLoading(false);
    }
  }, [searchQuery, API_URL]);

  // Local filtering function (fallback)
  const filterLocalData = useCallback((query) => {
    const lowerQuery = query.toLowerCase().trim();
    
    // Filter artists
    const filteredArtists = artists.filter(artist => 
      artist.name.toLowerCase().includes(lowerQuery)
    );
    
    // Filter songs from all artists
    const allSongs = artists.flatMap(artist => 
      (artist.songs || []).map(song => ({
        ...song,
        artistName: artist.name,
        artistId: artist._id
      }))
    );
    
    const filteredSongs = allSongs.filter(song => 
      song.title.toLowerCase().includes(lowerQuery)
    );
    
    // Filter albums (you might need to adjust based on your data structure)
    const allAlbums = artists.flatMap(artist => 
      (artist.albums || []).map(album => ({
        ...album,
        artistName: artist.name,
        artistId: artist._id
      }))
    );
    
    const filteredAlbums = allAlbums.filter(album => 
      album.title?.toLowerCase().includes(lowerQuery)
    );
    
    setSearchResults({
      artists: filteredArtists,
      songs: filteredSongs,
      albums: filteredAlbums
    });
  }, [artists]);

  // Handle search input change with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim()) {
        handleSearch();
      } else {
        setSearchResults(null);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, handleSearch]);

  // Play song from search results
  const playSongFromSearch = useCallback((song, artistName, artistId) => {
    if (!playSong) return;

    const songToPlay = {
      _id: song._id,
      title: song.title || 'Unknown Track',
      artist: artistName,
      audioUrl: getAudioUrl(song.audioUrl),
      coverUrl: getImageUrl(song.coverUrl),
      cover: getImageUrl(song.coverUrl),
    };

    // Get all songs from the same artist for queue
    const artist = artists.find(a => a._id === artistId);
    const queue = artist?.songs?.map(s => ({
      _id: s._id,
      title: s.title || 'Unknown Track',
      artist: artistName,
      audioUrl: getAudioUrl(s.audioUrl),
      coverUrl: getImageUrl(s.coverUrl),
      cover: getImageUrl(s.coverUrl),
    })) || [songToPlay];

    playSong(songToPlay, queue, 0);
  }, [playSong, getAudioUrl, getImageUrl, artists]);

  // Play first song of an artist + queue
  const playArtistFirstSong = useCallback(
    (artist) => {
      if (!artist.songs?.length || !playSong) return;

      const firstSong = artist.songs[0];

      const queue = artist.songs.map(s => ({
        _id: s._id,
        title: s.title || 'Unknown Track',
        artist: artist.name,
        audioUrl: getAudioUrl(s.audioUrl),
        coverUrl: getImageUrl(s.coverUrl || artist.image),
        cover: getImageUrl(s.coverUrl || artist.image),
      }));

      const songToPlay = {
        _id: firstSong._id,
        title: firstSong.title || 'Unknown Track',
        artist: artist.name,
        audioUrl: getAudioUrl(firstSong.audioUrl),
        coverUrl: getImageUrl(firstSong.coverUrl || artist.image),
        cover: getImageUrl(firstSong.coverUrl || artist.image),
      };

      playSong(songToPlay, queue, 0);
    },
    [playSong, getAudioUrl, getImageUrl]
  );

  // Clear search
  const clearSearch = useCallback(() => {
    setSearchQuery('');
    setSearchResults(null);
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);

  // Memoized artist cards
  const artistCards = useMemo(() => {
    const data = searchResults?.artists || artists;
    
    return data.map((artist) => {
      const hasSongs = artist.songs?.length > 0;

      return (
        <div key={artist._id} className="col-6 col-sm-4 col-md-3 col-lg-2 mb-4">
          <div
            className="text-center hover-lift"
            style={{ cursor: 'pointer' }}
            role="button"
            tabIndex={0}
            aria-label={`View ${artist.name}'s profile`}
            onClick={() => navigate(`/artist/${artist._id}`)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                navigate(`/artist/${artist._id}`);
              }
            }}
          >
            <div className="position-relative d-inline-block">
              <img
                src={getImageUrl(artist.image)}
                alt={`${artist.name} profile`}
                className="rounded-circle shadow-lg mb-3"
                style={{
                  width: '100%',
                  maxWidth: '220px',
                  aspectRatio: '1/1',
                  objectFit: 'cover',
                }}
                loading="lazy"
                onError={(e) => {
                  e.target.src = DEFAULT_ARTIST_COVER;
                  e.target.onerror = null;
                }}
              />
              {hasSongs && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    playArtistFirstSong(artist);
                  }}
                  className="position-absolute top-50 start-50 translate-middle btn btn-success rounded-circle shadow-lg opacity-0 hover-play-btn"
                  style={{
                    width: '70px',
                    height: '70px',
                    zIndex: 2,
                  }}
                  aria-label={`Play first song by ${artist.name}`}
                >
                  <i className="bi bi-play-fill fs-1" aria-hidden="true"></i>
                </button>
              )}
            </div>
            <h5 className="fw-bold mb-1 text-white">{artist.name}</h5>
            <p className="text-white-50 small">
              {artist.songs?.length || 0} song{artist.songs?.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      );
    });
  }, [artists, searchResults, navigate, playArtistFirstSong, getImageUrl]);

  // Search Results Components
  const renderSearchResults = () => {
    if (!searchResults || searchQuery.trim() === '') return null;

    const showArtists = activeTab === 'all' || activeTab === 'artists';
    const showSongs = activeTab === 'all' || activeTab === 'songs';
    const showAlbums = activeTab === 'all' || activeTab === 'albums';

    return (
      <div className="search-results-container mt-4">
        <div className="search-tabs mb-4">
          <div className="d-flex gap-2">
            {['All', 'Artists', 'Songs', 'Albums'].map((tab) => (
              <button
                key={tab}
                className={`search-tab ${activeTab === tab.toLowerCase() ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.toLowerCase())}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {searchLoading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Searching...</span>
            </div>
          </div>
        ) : (
          <>
            {/* Artists Results */}
            {showArtists && searchResults.artists?.length > 0 && (
              <div className="mb-5">
                <h3 className="text-white mb-4">Artists</h3>
                <div className="row g-4">
                  {searchResults.artists.map((artist) => (
                    <div key={artist._id} className="col-6 col-sm-4 col-md-3 col-lg-2">
                      <div
                        className="text-center"
                        style={{ cursor: 'pointer' }}
                        onClick={() => navigate(`/artist/${artist._id}`)}
                      >
                        <img
                          src={getImageUrl(artist.image)}
                          alt={artist.name}
                          className="rounded-circle mb-2"
                          style={{
                            width: '100%',
                            aspectRatio: '1/1',
                            objectFit: 'cover',
                          }}
                        />
                        <h6 className="text-white mb-0">{artist.name}</h6>
                        <small className="text-white-50">Artist</small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Songs Results */}
            {showSongs && searchResults.songs?.length > 0 && (
              <div className="mb-5">
                <h3 className="text-white mb-4">Songs</h3>
                <div className="list-group">
                  {searchResults.songs.map((song) => (
                    <div
                      key={song._id}
                      className="list-group-item bg-dark text-white border-secondary mb-2 rounded d-flex align-items-center justify-content-between hover-bg-dark"
                      style={{ cursor: 'pointer' }}
                      onClick={() => playSongFromSearch(song, song.artistName, song.artistId)}
                    >
                      <div className="d-flex align-items-center gap-3">
                        <img
                          src={getImageUrl(song.coverUrl)}
                          alt={song.title}
                          className="rounded"
                          style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                        />
                        <div>
                          <div className="fw-bold">{song.title}</div>
                          <div className="text-white-50 small">{song.artistName}</div>
                        </div>
                      </div>
                      <button className="btn btn-success btn-sm rounded-circle">
                        <i className="bi bi-play-fill"></i>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Albums Results */}
            {showAlbums && searchResults.albums?.length > 0 && (
              <div className="mb-5">
                <h3 className="text-white mb-4">Albums</h3>
                <div className="row g-4">
                  {searchResults.albums.map((album) => (
                    <div key={album._id} className="col-6 col-sm-4 col-md-3 col-lg-2">
                      <div className="text-center">
                        <img
                          src={getImageUrl(album.coverUrl)}
                          alt={album.title}
                          className="rounded mb-2"
                          style={{
                            width: '100%',
                            aspectRatio: '1/1',
                            objectFit: 'cover',
                          }}
                        />
                        <h6 className="text-white mb-0">{album.title}</h6>
                        <small className="text-white-50">{album.artistName}</small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* No Results */}
            {!searchResults.artists?.length && !searchResults.songs?.length && !searchResults.albums?.length && (
              <div className="text-center py-5">
                <i className="bi bi-search fs-1 text-white-50 mb-3"></i>
                <p className="text-white-50">No results found for "{searchQuery}"</p>
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  // Loading & Error States
  if (loading) {
    return (
      <div className="d-flex min-vh-100 bg-black text-white justify-content-center align-items-center">
        <div className="spinner-border text-success" style={{ width: '4rem', height: '4rem' }} role="status">
          <span className="visually-hidden">Loading artists...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="d-flex min-vh-100 bg-black text-white justify-content-center align-items-center">
        <div className="text-center">
          <p className="text-danger mb-3">Error: {error}</p>
          <button className="btn btn-outline-light" onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div style={{ paddingBottom: currentSong ? '110px' : '20px' }}>
        <div className="d-flex min-vh-100 bg-black text-white position-relative">
          <Sidebar />

          <div
            className="flex-grow-1 overflow-auto"
            style={{
              paddingBottom: currentSong ? '100px' : '20px',
              marginLeft: '240px',
            }}
          >
            <div className="container-fluid py-5 px-4">
              {/* Search Bar */}
              <div className="search-container mb-5">
                <form onSubmit={handleSearch} className="position-relative">
                  <div className="input-group input-group-lg">
                    <span className="input-group-text bg-dark border-secondary text-white">
                      <i className="bi bi-search"></i>
                    </span>
                    <input
                      ref={searchInputRef}
                      type="text"
                      className="form-control bg-dark text-white border-secondary"
                      placeholder="Search for artists, songs, or albums..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      aria-label="Search"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        className="btn btn-outline-secondary text-white"
                        onClick={clearSearch}
                      >
                        <i className="bi bi-x-lg"></i>
                      </button>
                    )}
                    <button type="submit" className="btn btn-success" disabled={searchLoading}>
                      {searchLoading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Searching...
                        </>
                      ) : (
                        'Search'
                      )}
                    </button>
                  </div>
                  {!searchQuery && (
                    <div className="quick-suggestions mt-3">
                      <p className="text-white-50 mb-2">Try searching for:</p>
                      <div className="d-flex flex-wrap gap-2">
                        {artists.slice(0, 5).map((artist) => (
                          <button
                            key={artist._id}
                            type="button"
                            className="btn btn-outline-light btn-sm"
                            onClick={() => setSearchQuery(artist.name)}
                          >
                            {artist.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </form>
              </div>

              {/* Search Results or Regular Content */}
              {searchResults ? (
                <div>
                  <h2 className="text-white mb-4">
                    Search Results for "{searchQuery}"
                    <button
                      type="button"
                      className="btn btn-link text-white-50 ms-3"
                      onClick={clearSearch}
                    >
                      Clear Search
                    </button>
                  </h2>
                  {renderSearchResults()}
                </div>
              ) : (
                <>
                  <h1 className="display-5 fw-bold mb-5 text-success">Discover Artists</h1>

                  {artists.length === 0 ? (
                    <div className="text-center py-5">
                      <p className="text-white-50 fs-4">No artists found yet.</p>
                    </div>
                  ) : (
                    <div className="row g-4 g-lg-5">{artistCards}</div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        body {
          background-color: #000 !important;
          color: #fff !important;
        }

        .hover-lift {
          transition: transform 0.3s ease;
        }
        .hover-lift:hover {
          transform: translateY(-12px);
        }
        .hover-lift:hover .hover-play-btn {
          opacity: 1 !important;
          transform: translate(-50%, -50%) scale(1.15);
        }
        .hover-play-btn {
          background: #1db954 !important;
          border: none;
          transition: all 0.3s ease;
          opacity: 0;
        }
        .hover-play-btn:hover {
          background: #1ed760 !important;
          transform: translate(-50%, -50%) scale(1.25) !important;
          opacity: 1 !important;
        }

        .search-tab {
          background: transparent;
          border: none;
          color: #6c757d;
          padding: 8px 16px;
          border-radius: 20px;
          font-weight: 600;
          transition: all 0.2s;
        }
        
        .search-tab:hover {
          color: white;
          background-color: rgba(255,255,255,0.1);
        }
        
        .search-tab.active {
          color: white;
          background-color: #333;
        }

        .hover-bg-dark:hover {
          background-color: rgba(255,255,255,0.1) !important;
        }

        .search-container {
          max-width: 800px;
          margin: 0 auto;
        }
      `}</style>
    </>
  );
}

export default UserDashboard;