// src/components/SearchOverlay.jsx
import React, { useState, useEffect, useRef } from 'react';

const SearchOverlay = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 bg-black bg-opacity-95 z-top"
      style={{ zIndex: 9999 }}
      onClick={onClose}
    >
      <div className="container-fluid py-5" onClick={(e) => e.stopPropagation()}>
        <div className="max-w-4xl mx-auto">
          {/* Close button */}
          <button
            onClick={onClose}
            className="btn-close btn-close-white position-absolute top-0 end-0 me-5 mt-4"
            style={{ fontSize: '1.5rem' }}
            aria-label="Close"
          />

          {/* Search Input */}
          <div className="d-flex align-items-center bg-dark rounded-4 p-4 shadow-lg">
            <i className="bi bi-search text-white fs-3 me-4"></i>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="What do you want to listen to?"
              className="form-control form-control-lg bg-transparent border-0 text-white fs-3"
              style={{ outline: 'none', boxShadow: 'none' }}
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="btn p-2"
              >
                <i className="bi bi-x-circle-fill text-white-50 fs-4"></i>
              </button>
            )}
          </div>

          {/* Optional: Show recent searches or suggestions */}
          {!query && (
            <div className="mt-5 text-white">
              <h5>Search for artists, songs, or albums</h5>
              <p className="text-white-50">Start typing to see results</p>
            </div>
          )}

          {/* Here you can add search results when query changes */}
          {query && (
            <div className="mt-4 text-white">
              <p>Searching for: <strong>"{query}"</strong></p>
              {/* Later: integrate with Spotify API or mock results */}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchOverlay;