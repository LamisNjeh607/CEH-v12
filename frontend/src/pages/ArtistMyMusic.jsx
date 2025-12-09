// src/pages/ArtistMyMusic.jsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

const ArtistMyMusic = () => {
  const { artistId } = useParams();
  const [releases, setReleases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  // Beautiful offline-safe fallback
  const NO_COVER_IMAGE =
    'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMjIyIj48L3JlY3Q+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMjgiIGZpbGw9IiM4ODgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiI+Tm8gQ292ZXI8L3RleHQ+PC9zdmc+';

  useEffect(() => {
    const fetchMusic = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE_URL}/api/artists/${artistId}`);
        const data = await res.json();

        if (data.success && data.artist) {
          const songs = (data.artist.songs || []).map(s => ({ ...s, type: 'single' }));
          const albums = (data.artist.albums || []).map(a => ({ ...a, type: 'album' }));

          const allReleases = [...songs, ...albums]
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

          setReleases(allReleases);
        } else {
          setError(data.message || 'Failed to load your music');
        }
      } catch (err) {
        setError('Backend is offline');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (artistId) fetchMusic();
  }, [artistId]);

  // FINAL BULLETPROOF IMAGE LOGIC — works for Songs AND Albums
  const getCoverUrl = (item) => {
    // Try every possible field name
    const possiblePaths = [
      item.coverUrl,
      item.image,
      item.coverImage,
      item.artwork,
      item.photo,
      item.cover // sometimes used
    ];

    const path = possiblePaths.find(p => p && typeof p === 'string' && p.trim() !== '');

    if (!path) return NO_COVER_IMAGE;

    let cleanPath = path.trim();
    if (cleanPath.startsWith('/')) cleanPath = cleanPath.slice(1);

    return `${API_BASE_URL}/${cleanPath}`;
  };

  return (
    <div className="min-vh-100 bg-dark text-white py-5">
      <div className="container">
        <h1 className="display-5 mb-5 fw-bold">My Music</h1>

        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}>
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        )}

        {error && <div className="alert alert-danger text-center">{error}</div>}

        {!loading && !error && releases.length === 0 && (
          <div className="text-center py-5">
            <h3>No music uploaded yet</h3>
            <p className="text-white-50">Time to release your first track!</p>
          </div>
        )}

        {!loading && !error && releases.length > 0 && (
          <div className="row g-4">
            {releases.map(item => (
              <div key={item._id} className="col-6 col-md-4 col-lg-3">
                <div className="card bg-black border-0 shadow-sm rounded overflow-hidden hover-shadow position-relative">
                  <div className="ratio ratio-1x1">
                    <img
                      src={getCoverUrl(item)}
                      alt={item.title || item.name}
                      className="card-img-top"
                      style={{ objectFit: 'cover' }}
                      loading="lazy"
                      onError={(e) => {
                        if (!e.target.src.includes('data:image')) {
                          e.target.src = NO_COVER_IMAGE;
                        }
                      }}
                    />
                  </div>

                  <div className="card-body p-3">
                    <h6 className="card-title text-truncate fw-bold mb-1">
                      {item.title || item.name}
                    </h6>
                    <small className="text-muted">
                      {new Date(item.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        year: 'numeric'
                      })}
                    </small>
                  </div>

                  <div className="position-absolute top-0 end-0 p-3">
                    <span className={`badge rounded-pill px-3 py-2 fw-bold text-white ${
                      item.type === 'album' ? 'bg-primary' : 'bg-success'
                    }`}>
                      {item.type === 'album' ? 'Album' : 'Single'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>
        {`
          .hover-shadow {
            transition: all 0.3s ease;
          }
          .hover-shadow:hover {
            transform: translateY(-8px);
            box-shadow: 0 15px 35px rgba(0,0,0,0.6) !important;
          }
        `}
      </style>
    </div>
  );
};

export default ArtistMyMusic;