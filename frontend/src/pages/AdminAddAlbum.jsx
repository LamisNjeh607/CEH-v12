// src/pages/AdminAddAlbum.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './AdminAddAlbum.css';

const AdminAddAlbum = () => {
  const { artistId } = useParams();
  const navigate = useNavigate();

  const [artist, setArtist] = useState(null);
  const [albumName, setAlbumName] = useState('');
  const [albumCover, setAlbumCover] = useState(null);
  const [albumCoverPreview, setAlbumCoverPreview] = useState(null);
  const [songs, setSongs] = useState([{ title: '', mp3File: null }]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  // Fetch artist name
  useEffect(() => {
    const fetchArtist = async () => {
      if (!artistId) return navigate('/admin/all-artists');
      try {
        const res = await fetch(`${API_URL}/api/artists/${artistId}`);
        const data = await res.json();
        if (data.success) setArtist(data.artist);
        else setError('Artist not found');
      } catch (err) {
        setError('Failed to load artist');
      }
    };
    fetchArtist();
  }, [artistId, API_URL, navigate]);

  const handleAlbumCoverChange = (e) => {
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

  const addSongField = () => setSongs([...songs, { title: '', mp3File: null }]);
  const removeSongField = (index) => setSongs(songs.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); 
    setSuccess(''); 
    setSubmitting(true);

    // Validation
    if (!albumName.trim()) return setError('Album name is required');
    if (!albumCover) return setError('Album cover is required');
    if (songs.length === 0) return setError('Add at least one song');
    if (songs.some(s => !s.title.trim() || !s.mp3File)) {
      return setError('Every song must have a title and audio file');
    }

    try {
      // STEP 1: Create Album
      const albumForm = new FormData();
      albumForm.append('name', albumName.trim());
      albumForm.append('artist', artistId);
      albumForm.append('cover', albumCover);

      const albumRes = await fetch(`${API_URL}/api/albums`, {
        method: 'POST',
        body: albumForm,
      });

      if (!albumRes.ok) {
        const err = await albumRes.json();
        throw new Error(err.message || 'Failed to create album');
      }

      const albumData = await albumRes.json();
      const albumId = albumData.album._id;

      // STEP 2: Upload Songs — NOW WITH ALBUM COVER AS SONG COVER
      for (let i = 0; i < songs.length; i++) {
        const song = songs[i];

        const songForm = new FormData();
        songForm.append('title', song.title.trim());
        songForm.append('artist', artistId);
        songForm.append('album', albumId);
        songForm.append('audio', song.mp3File);
        songForm.append('cover', albumCover); // THIS LINE IS THE FIX

        const songRes = await fetch(`${API_URL}/api/songs`, {
          method: 'POST',
          body: songForm,
        });

        if (!songRes.ok) {
          const err = await songRes.json();
          throw new Error(`Song "${song.title}" failed: ${err.message || 'Upload error'}`);
        }

        const songData = await songRes.json();
        console.log(`Uploaded: ${songData.song.title}`);
      }

      setSuccess(`Album "${albumName}" + ${songs.length} songs uploaded successfully!`);
      setTimeout(() => navigate(`/admin/artist/${artistId}`), 2000);

    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  if (!artist) {
    return (
      <div className="min-vh-100 bg-dark text-white d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-success mb-3" />
          <h3>Loading artist...</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-dark text-white py-5">
      <div className="container">
        <button onClick={() => navigate(-1)} className="btn btn-outline-success mb-4">
          ← Back
        </button>

        <h1 className="display-5 mb-3">
          Add New Album for <strong className="text-success">{artist.name}</strong>
        </h1>

        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="bg-black p-5 rounded shadow-lg">
          {/* Album Name */}
          <div className="mb-4">
            <label className="form-label fw-bold">Album Title</label>
            <input
              type="text"
              className="form-control bg-secondary text-white border-0"
              value={albumName}
              onChange={(e) => setAlbumName(e.target.value)}
              placeholder="e.g. After Hours, Dua Lipa, etc."
              required
            />
          </div>

          {/* Album Cover */}
          <div className="mb-5">
            <label className="form-label fw-bold">Album Cover</label>
            <div className="text-center">
              {albumCoverPreview ? (
                <div className="d-inline-block position-relative">
                  <img
                    src={albumCoverPreview}
                    alt="Album cover preview"
                    className="img-fluid rounded shadow-lg"
                    style={{ maxHeight: '320px', objectFit: 'cover' }}
                  />
                  <div className="position-absolute top-0 start-0 w-100 h-100 rounded bg-dark opacity-10"></div>
                </div>
              ) : (
                <div className="border border-secondary border-2 rounded-4 p-5 text-muted bg-secondary bg-opacity-10">
                  <h5>No cover selected</h5>
                  <p className="mb-0">This cover will be used for all songs</p>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleAlbumCoverChange}
                className="form-control mt-3 bg-secondary text-white"
                required
              />
            </div>
          </div>

          {/* Songs List */}
          <div className="mb-5">
            <h3 className="mb-4">Songs ({songs.length})</h3>
            {songs.map((song, i) => (
              <div key={i} className="row align-items-center mb-3 p-4 bg-secondary bg-opacity-10 rounded-3 border border-secondary">
                <div className="col-md-5">
                  <input
                    type="text"
                    className="form-control bg-dark text-white border-0"
                    placeholder="Song title"
                    value={song.title}
                    onChange={(e) => updateSong(i, 'title', e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-5">
                  <input
                    type="file"
                    accept="audio/*"
                    className="form-control bg-dark text-white border-0"
                    onChange={(e) => updateSong(i, 'mp3File', e.target.files[0])}
                    required
                  />
                </div>
                <div className="col-md-2 text-end">
                  {songs.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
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
              className="btn btn-outline-success mt-3"
              onClick={addSongField}
            >
              + Add Another Song
            </button>
          </div>

          {/* Submit */}
          <div className="text-center">
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-success btn-lg px-5 fw-bold"
              style={{ minWidth: '280px' }}
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Uploading Album...
                </>
              ) : (
                `Create Album & Upload ${songs.length} Song${songs.length > 1 ? 's' : ''}`
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminAddAlbum;