// src/pages/UserCreatePlaylist.jsx
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import 'bootstrap-icons/font/bootstrap-icons.css';

const DEFAULT_PLAYLIST_COVER =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjMwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMzMzIj48L3JlY3Q+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iNDAiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiPk15IFBsYXlsaXN0PC90ZXh0Pjwvc3ZnPg==';

function UserCreatePlaylist() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [coverFile, setCoverFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(DEFAULT_PLAYLIST_COVER);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  // Fake user for display (no real login)
  const currentUser = { name: 'Guest User', email: 'guest@spotify.com' };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreviewUrl(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Please enter a playlist name');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('description', description.trim());
    if (coverFile) formData.append('cover', coverFile);

    try {
      const res = await fetch(`${API_URL}/api/playlists`, {
        method: 'POST',
        // NO HEADERS, NO TOKEN, NO AUTH
        body: formData,
      });

      const data = await res.json();

      if (res.ok && data.success) {
        alert('Playlist created successfully!');
        navigate(`/playlist/${data.playlist._id}`);
      } else {
        alert(data.message || 'Failed to create playlist');
      }
    } catch (err) {
      console.error('Error:', err);
      alert('Cannot connect to server. Is backend running on port 4000?');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    // Optional: just go to home
    navigate('/');
  };

  return (
    <div className="d-flex min-vh-100 bg-black text-white">
      {/* ========== SIDEBAR ========== */}
      <div className="bg-dark-subtle d-flex flex-column p-4" style={{ width: '280px', minHeight: '100vh', position: 'sticky', top: 0 }}>
        <div className="mb-5">
          <Link to="/dashboard">
            <img
              src="https://storage.googleapis.com/pr-newsroom-wp/1/2018/11/Spotify_Logo_CMYK_Green.png"
              alt="Logo"
              height="56"
            />
          </Link>
        </div>

        <nav className="flex-grow-1">
          <ul className="list-unstyled d-grid gap-3 mb-5">
            <li>
              <Link
                to="/dashboard"
                className="d-flex align-items-center gap-3 text-white-50 hover-text-white text-decoration-none py-2 px-3 rounded-3 fw-bold"
              >
                <i className="bi bi-house-door-fill fs-4"></i> Home
              </Link>
            </li>
            <li>
              <Link
                to="/search"
                className="d-flex align-items-center gap-3 text-white-50 hover-text-white text-decoration-none py-2 px-3 rounded-3 fw-bold"
              >
                <i className="bi bi-search fs-4"></i> Search
              </Link>
            </li>
            <li>
              <Link
                to="/library"
                className="d-flex align-items-center gap-3 text-white-50 hover-text-white text-decoration-none py-2 px-3 rounded-3 fw-bold"
              >
                <i className="bi bi-music-note-list fs-4"></i> Your Library
              </Link>
            </li>
          </ul>

          <ul className="list-unstyled d-grid gap-3">
            <li>
              <Link
                to="/create-playlist"
                className={`d-flex align-items-center gap-3 text-decoration-none py-2 px-3 rounded-3 fw-bold ${
                  location.pathname === '/create-playlist'
                    ? 'bg-success/20 text-white'
                    : 'text-white-50 hover-text-white'
                }`}
              >
                <div className="bg-secondary d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                  <i className="bi bi-plus-square fs-3"></i>
                </div>
                <span>Create Playlist</span>
              </Link>
            </li>

            <li>
              <Link
                to="/liked"
                className="d-flex align-items-center gap-3 text-white-50 hover-text-white text-decoration-none py-2 px-3 rounded-3"
              >
                <div className="bg-gradient-green d-flex align-items-center justify-content-center text-black" style={{ width: '48px', height: '48px' }}>
                  <i className="bi bi-heart-fill fs-4"></i>
                </div>
                <span className="fw-bold">Liked Songs</span>
              </Link>
            </li>
          </ul>
        </nav>

        <div className="border-top border-secondary pt-4 mt-auto">
          <div className="d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-3">
              <div className="bg-secondary rounded-circle d-flex align-items-center justify-content-center text-white fw-bold" style={{ width: '40px', height: '40px' }}>
                G
              </div>
              <div>
                <div className="fw-bold small">Guest User</div>
                <div className="text-white-50" style={{ fontSize: '0.75rem' }}>Free Account</div>
              </div>
            </div>
            <button onClick={handleLogout} className="btn btn-link text-white-50 p-0">
              <i className="bi bi-box-arrow-right fs-5"></i>
            </button>
          </div>
        </div>
      </div>

      {/* ========== MAIN CONTENT ========== */}
      <div className="flex-grow-1 overflow-auto">
        <div className="container py-5">
          <div className="row justify-content-center">
            <div className="col-lg-8 col-xl-6">
              <div className="bg-dark rounded-3 p-5 shadow-lg">
                <h1 className="display-5 fw-bold mb-5 text-center text-success">Create New Playlist</h1>

                <form onSubmit={handleSubmit}>
                  <div className="text-center mb-5">
                    <label htmlFor="cover-upload" style={{ cursor: 'pointer' }}>
                     
                      <div className="mt-3">
                        
                      </div>
                    </label>
                    <input
                      id="cover-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="d-none"
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-bold fs-5">Playlist Name *</label>
                    <input
                      type="text"
                      className="form-control form-control-lg bg-dark border-secondary text-white"
                      placeholder="My awesome playlist"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      autoFocus
                    />
                  </div>

                  <div className="mb-5">
                    <label className="form-label fw-bold fs-5">Description</label>
                    <textarea
                      className="form-control bg-dark border-secondary text-white"
                      rows="4"
                      placeholder="Add an optional description..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>

                  <div className="d-flex gap-3 justify-content-center">
                    <Link to="/dashboard" className="btn btn-outline-light btn-lg px-5">
                      Cancel
                    </Link>
                    <button
                      type="submit"
                      disabled={loading || !name.trim()}
                      className="btn btn-success btn-lg px-5 shadow-lg"
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Creating...
                        </>
                      ) : (
                        'Create Playlist'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .hover-text-white:hover { color: white !important; }
        .bg-gradient-green { background: linear-gradient(135deg, #1db954, #1ed760); }
        input:focus, textarea:focus {
          background-color: #333 !important;
          box-shadow: 0 0 0 3px rgba(29,185,84,.3) !important;
          border-color: #1db954 !important;
        }
      `}</style>
    </div>
  );
}

export default UserCreatePlaylist;