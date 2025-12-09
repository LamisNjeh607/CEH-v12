// src/pages/AdminAddSong.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const AdminAddSong = () => {
  const { artistId } = useParams(); // ← Gets artist ID from URL
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [albumId, setAlbumId] = useState('');
  const [albums, setAlbums] = useState([]);
  const [artist, setArtist] = useState(null);
  const [loading, setLoading] = useState(true);

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  // Fetch artist + albums
  useEffect(() => {
    const fetchData = async () => {
      if (!artistId) {
        alert('No artist selected!');
        navigate(-1);
        return;
      }

      try {
        // Fetch artist
        const artistRes = await fetch(`${API_BASE_URL}/api/artists/${artistId}`);
        const artistData = await artistRes.json();
        if (artistData.success) setArtist(artistData.artist);

        // Fetch artist's albums
        const albumsRes = await fetch(`${API_BASE_URL}/api/artists/${artistId}/albums`);
        const albumsData = await albumsRes.json();
        if (albumsData.success) {
          setAlbums(albumsData.albums || []);
        }
      } catch (err) {
        console.error('Failed to load data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [artistId, navigate, API_BASE_URL]); // Added dependencies for useEffect

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !audioFile) {
      alert('Title and audio file are required!');
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('artist', artistId);
    formData.append('audio', audioFile);
    if (coverFile) formData.append('cover', coverFile);
    if (albumId) formData.append('album', albumId);

    try {
      const res = await fetch(`${API_BASE_URL}/api/songs`, {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (data.success) {
        alert('Song added successfully!');
        navigate(`/admin/artist/${artistId}`);
      } else {
        alert(data.message || 'Failed to add song');
      }
    } catch (err) {
      // This will catch the 'Failed to fetch' error if the server is down
      alert('Upload failed: Server unreachable or error.'); 
    }
  };

  if (loading) return <div className="text-white text-center py-5">Loading...</div>;
  if (!artist) return <div className="text-danger text-center py-5">Artist not found</div>;

  return (
    <div className="min-vh-100 bg-dark text-white py-5">
      <div className="container">
        <button onClick={() => navigate(-1)} className="btn btn-outline-success mb-4">
          ← Back
        </button>

        <h1 className="display-5 mb-4">Add Song for <strong>{artist.name}</strong></h1>

        <form onSubmit={handleSubmit} className="row g-4">
          <div className="col-md-6">
            <label className="form-label">Song Title</label>
            <input
              type="text"
              className="form-control bg-secondary text-white"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Album (Optional)</label>
            <select
              className="form-select bg-secondary text-white"
              value={albumId}
              onChange={(e) => setAlbumId(e.target.value)}
            >
              <option value="">No Album</option>
              {albums.map(album => (
                <option key={album._id} value={album._id}>{album.name}</option>
              ))}
            </select>
          </div>

          <div className="col-12">
            <label className="form-label">Audio File (MP3)</label>
            <input
              type="file"
              accept="audio/*"
              className="form-control bg-secondary text-white"
              onChange={(e) => setAudioFile(e.target.files[0])}
              required
            />
          </div>

          <div className="col-12">
            <label className="form-label">Cover Art (Optional)</label>
            <input
              type="file"
              accept="image/*"
              className="form-control bg-secondary text-white"
              onChange={(e) => setCoverFile(e.target.files[0])}
            />
          </div>

          <div className="col-12">
            <button type="submit" className="btn btn-success btn-lg">
              Upload Song
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminAddSong;