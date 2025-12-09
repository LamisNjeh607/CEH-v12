// src/components/SearchModal.jsx
import React, { useState, useEffect, useRef } from 'react';

const SearchModal = ({ isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="position-fixed top-0 start-0 w-100 h-100"
      style={{ 
        backgroundColor: 'rgba(0, 0, 0, 0.95)', 
        zIndex: 9999,
        padding: '20px'
      }}
      onClick={onClose}
    >
      <div 
        className="bg-dark rounded-4 p-4 mx-auto"
        style={{ 
          maxWidth: '600px',
          marginTop: '100px'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex align-items-center justify-content-between mb-4">
          <h2 className="text-white m-0">Search</h2>
          <button 
            onClick={onClose}
            className="btn btn-link text-white p-0"
          >
            <i className="bi bi-x-lg fs-3"></i>
          </button>
        </div>
        
        <div className="input-group input-group-lg mb-4">
          <span className="input-group-text bg-dark border-secondary text-white">
            <i className="bi bi-search"></i>
          </span>
          <input
            ref={inputRef}
            type="text"
            className="form-control bg-dark text-white border-secondary"
            placeholder="Search for artists, songs, or albums..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        
        {searchQuery ? (
          <div className="text-white">
            <p className="text-white-50">Search results for: <span className="text-white">{searchQuery}</span></p>
            {/* You would fetch and display real results here */}
            <div className="mt-4">
              <p className="text-white-50 mb-3">Connect to Spotify API or your backend to show real results</p>
            </div>
          </div>
        ) : (
          <div className="text-center text-white-50 py-5">
            <i className="bi bi-search fs-1 mb-3 d-block"></i>
            <p>Type to start searching</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchModal;