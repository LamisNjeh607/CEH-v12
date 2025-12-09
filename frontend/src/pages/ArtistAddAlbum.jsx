// src/pages/ArtistAddAlbum.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const ArtistAddAlbum = () => {
  const { artistId } = useParams();
  const navigate = useNavigate();

  const [albumName, setAlbumName] = useState('');
  const [albumCover, setAlbumCover] = useState(null);
  const [albumCoverPreview, setAlbumCoverPreview] = useState(null);
  const [songs, setSongs] = useState([{ title: '', mp3File: null }]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Verify artist access (Note: This is just client-side, server must enforce)
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    // Removed token check, relying on local 'user' and artistId from URL
    if (!user || user.role !== 'artist') {
      navigate('/login');
    }
    // Optional: Add check to ensure artistId in URL matches logged-in user's artist profile ID
    // if (user.artistId !== artistId) { /* Handle mismatch */ }
  }, [navigate, artistId]);

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAlbumCover(file);
      setAlbumCoverPreview(URL.createObjectURL(file));
    }
  };

  const updateSong = (index, field, value) => {
    const updated = [...songs];
    updated[index][field] = value;
    setSongs(updated);
  };

  const addSongField = () => {
    setSongs([...songs, { title: '', mp3File: null }]);
  };

  const removeSongField = (index) => {
    setSongs(songs.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    // Validation
    if (!albumName.trim()) { setSubmitting(false); return setError('Album name is required'); }
    if (!albumCover) { setSubmitting(false); return setError('Album cover is required'); }
    if (songs.length === 0) { setSubmitting(false); return setError('Add at least one song'); }
    if (songs.some(s => !s.title.trim() || !s.mp3File)) {
      setSubmitting(false); 
      return setError('Every song must have a title and audio file');
    }

    try {
      // NOTE: Removed localStorage.getItem('token') as the backend uses sessions/cookies.
      
      // Step 1: Create Album
      const albumForm = new FormData();
      albumForm.append('name', albumName.trim());
      albumForm.append('artist', artistId);
      albumForm.append('cover', albumCover);

      const albumRes = await fetch(`${API_URL}/api/albums`, {
        method: 'POST',
        // ⬅️ FIX: REMOVED TOKEN HEADER. Rely on session cookie.
        body: albumForm,
      });

      if (!albumRes.ok) {
         // Attempt to read error message from JSON body
         const errData = await albumRes.json().catch(() => ({ message: 'Unknown server error' }));
         throw new Error(errData.message || 'Failed to create album');
      }
      
      const albumData = await albumRes.json();
      const albumId = albumData.album._id;
      
      let successfulSongs = 0;

      // Step 2: Upload Songs (with album cover as song cover)
      for (const song of songs) {
        const songForm = new FormData();
        songForm.append('title', song.title.trim());
        songForm.append('artist', artistId);
        songForm.append('album', albumId);
        songForm.append('audio', song.mp3File);
        songForm.append('cover', albumCover); // Use album cover for all songs

        const songRes = await fetch(`${API_URL}/api/songs`, {
          method: 'POST',
          // ⬅️ FIX: REMOVED TOKEN HEADER. Rely on session cookie.
          body: songForm,
        });

        if (!songRes.ok) {
          const err = await songRes.json().catch(() => ({ message: 'Upload failed' }));
          throw new Error(`"${song.title}" failed: ${err.message}`);
        }
        successfulSongs++;
      }

      setSuccess(`Album "${albumName}" + ${successfulSongs} song${successfulSongs > 1 ? 's' : ''} uploaded!`);
      setTimeout(() => navigate('/artist/dashboard'), 2000);

    } catch (err) {
      console.error("Upload error:", err.message);
      setError(err.message || 'Upload failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100 text-white" style={{ background: 'linear-gradient(180deg, #121212 0%, #000 100%)' }}>
      <div className="container py-5">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-5">
          <button onClick={() => navigate(-1)} className="btn btn-outline-light">
            Back to Dashboard
          </button>
          <h1 className="display-5 fw-bold">Create New Album</h1>
          <div style={{ width: 120 }}></div>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="row g-5">
          {/* Album Info */}
          <div className="col-lg-5">
            <div className="card bg-black border-secondary shadow-lg">
              <div className="card-body p-5 text-center">
                <h4 className="mb-4">Album Cover</h4>
                {albumCoverPreview ? (
                  <img
                    src={albumCoverPreview}
                    alt="Album cover"
                    className="img-fluid rounded shadow"
                    style={{ maxHeight: '380px', objectFit: 'cover' }}
                  />
                ) : (
                  <div className="bg-secondary bg-opacity-10 border border-dashed border-secondary rounded-3 d-flex align-items-center justify-content-center" style={{ height: '380px' }}>
                    <p className="text-white-50 mb-0">No cover selected</p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverChange}
                  className="form-control mt-4 bg-dark text-white border-secondary"
                  required
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="form-label fw-bold">Album Title</label>
              <input
                type="text"
                className="form-control form-control-lg bg-dark text-white border-secondary"
                value={albumName}
                onChange={(e) => setAlbumName(e.target.value)}
                placeholder="Enter album name"
                required
              />
            </div>
          </div>

          {/* Songs List */}
          <div className="col-lg-7">
            <div className="card bg-black border-secondary shadow-lg">
              <div className="card-header bg-dark border-bottom border-secondary">
                <h4 className="mb-0">Songs ({songs.length})</h4>
              </div>
              <div className="card-body p-4">
                {songs.map((song, i) => (
                  <div key={i} className="row align-items-center mb-4 p-3 bg-dark bg-opacity-50 rounded">
                    <div className="col-5">
                      <input
                        type="text"
                        className="form-control bg-secondary text-white border-0"
                        placeholder="Song title"
                        value={song.title}
                        onChange={(e) => updateSong(i, 'title', e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-5">
                      <input
                        type="file"
                        accept="audio/*"
                        className="form-control bg-secondary text-white border-0"
                        onChange={(e) => updateSong(i, 'mp3File', e.target.files[0])}
                        required
                      />
                    </div>
                    <div className="col-2 text-end">
                      {songs.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => removeSongField(i)}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addSongField}
                  className="btn btn-outline-success w-100"
                >
                  + Add Another Song
                </button>
              </div>
            </div>

            <div className="text-center mt-5">
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-success btn-lg px-5 fw-bold"
                style={{ minWidth: '260px' }}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Uploading Album...
                  </>
                ) : (
                  `Upload Album • ${songs.length} Song${songs.length > 1 ? 's' : ''}`
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ArtistAddAlbum;