// src/components/Sidebar.jsx
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import 'bootstrap-icons/font/bootstrap-icons.css';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // No login needed → fake user
  const currentUser = { name: 'Guest User' };

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div 
      className="bg-dark-subtle d-flex flex-column p-4" 
      style={{ 
        width: '280px', 
        minHeight: '100vh', 
        position: 'sticky', 
        top: 0 
      }}
    >
      {/* Logo */}
      <div className="mb-5">
        <Link to="/dashboard">
          <img
            src="https://storage.googleapis.com/pr-newsroom-wp/1/2018/11/Spotify_Logo_CMYK_Green.png"
            alt="Spotify"
            height="56"
          />
        </Link>
      </div>

      {/* Main Navigation */}
      <nav className="flex-grow-1">
        <ul className="list-unstyled d-grid gap-3">
          <li>
            <Link
              to="/dashboard"
              className={`d-flex align-items-center gap-3 text-white text-decoration-none py-2 px-3 rounded-3 fw-bold ${
                isActive('/dashboard') || isActive('/') ? 'bg-dark text-white' : 'text-white-50'
              }`}
              style={{ 
                fontSize: '1.1rem',
                ':hover': {
                  backgroundColor: 'rgba(255,255,255,0.1)'
                }
              }}
            >
              <i className="bi bi-house-door-fill fs-4"></i>
              <span>Home</span>
            </Link>
          </li>
          
          
          <li>
            <Link
              to="/library"
              className={`d-flex align-items-center gap-3 text-decoration-none py-2 px-3 rounded-3 fw-bold ${
                isActive('/library') ? 'bg-dark text-white' : 'text-white-50'
              }`}
              style={{ 
                fontSize: '1.1rem',
                ':hover': {
                  backgroundColor: 'rgba(255,255,255,0.1)'
                }
              }}
            >
              <i className="bi bi-music-note-list fs-4"></i>
              <span>Your Library</span>
            </Link>
          </li>
        </ul>

        {/* Quick Actions */}
        <div className="mt-5">
          <ul className="list-unstyled d-grid gap-3">
            <li>
              <Link
                to="/create-playlist"
                className="d-flex align-items-center gap-3 text-white-50 text-decoration-none py-2 px-3 rounded-3"
                style={{
                  ':hover': {
                    color: 'white'
                  }
                }}
              >
                <div 
                  className="bg-secondary d-flex align-items-center justify-content-center" 
                  style={{ 
                    width: '48px', 
                    height: '48px' 
                  }}
                >
                  <i className="bi bi-plus-square fs-3"></i>
                </div>
                <span className="fw-bold">Create Playlist</span>
              </Link>
            </li>
            <li>
              <Link
                to="/liked"
                className="d-flex align-items-center gap-3 text-white-50 text-decoration-none py-2 px-3 rounded-3"
                style={{
                  ':hover': {
                    color: 'white'
                  }
                }}
              >
               
                
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* User Profile */}
      <div className="border-top border-secondary pt-4 mt-auto">
        <div className="d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-3">
            <div
              className="bg-secondary rounded-circle d-flex align-items-center justify-content-center text-white fw-bold"
              style={{ width: '40px', height: '40px', fontSize: '1rem' }}
            >
              {currentUser.name?.[0]?.toUpperCase() || 'G'}
            </div>
            <div>
              <div className="fw-bold small">{currentUser.name || 'Guest'}</div>
              <div className="text-white-50" style={{ fontSize: '0.75rem' }}>Free Account</div>
            </div>
          </div>
          <button 
            onClick={handleLogout} 
            className="btn btn-link text-white-50 p-0"
            style={{
              ':hover': {
                color: 'white'
              }
            }}
          >
            <i className="bi bi-box-arrow-right fs-5"></i>
          </button>
        </div>
      </div>
      <button 
  onClick={handleLogout} 
  className="btn btn-link text-white-50 p-0"
  style={{
    ':hover': {
      color: 'white'
    }
  }}
>
  <i className="bi bi-box-arrow-right fs-5"></i>
</button>
 <button 
          onClick={handleLogout}
          className="btn btn-danger w-100 d-flex align-items-center justify-content-center gap-2"
        >
          <i className="bi bi-box-arrow-right"></i>
          Log Out
        </button>
          <style>{`
        .hover-bg-light:hover {
          background-color: rgba(255, 255, 255, 0.1);
        }
      `}</style>
      <style>{`
  .hover-bg-dark:hover { background-color: rgba(255,255,255,0.1); }
  .hover-text-white:hover { color: white !important; }
  .bg-gradient-green { background: linear-gradient(135deg, #1db954, #1ed760); }
`}</style>
    </div>
  );
};

export default Sidebar;