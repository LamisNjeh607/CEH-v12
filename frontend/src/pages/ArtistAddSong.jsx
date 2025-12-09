// src/pages/ArtistAddSong.jsx
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const ArtistAddSong = () => {
  const { artistId } =useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!audioFile || !title) return alert('Title and audio required');

    setLoading(true);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('artist', artistId);
    formData.append('audio', audioFile);
    if (coverFile) formData.append('cover', coverFile);

    try {
      const res = await fetch('/api/songs', {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        body: formData
      });

      if (res.ok) {
        alert('Song uploaded!');
        navigate('/artist/dashboard');
      }
    } catch (err) {
      alert('Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 bg-dark text-white py-5">
      <div className="container">
        <button onClick={() => navigate(-1)} className="btn btn-outline-light mb-4">Back</button>
        <h1 className="display-5">Upload New Song</h1>

        <form onSubmit={handleSubmit} className="mt-4">
          <input type="text" className="form-control bg-secondary text-white mb-3" placeholder="Song Title" value={title} onChange={e => setTitle(e.target.value)} required />
          <input type="file" accept="audio/*" className="form-control bg-secondary text-white mb-3" onChange={e => setAudioFile(e.target.files[0])} required />
          <input type="file" accept="image/*" className="form-control bg-secondary text-white mb-4" onChange={e => setCoverFile(e.target.files[0])} />
          <button type="submit" disabled={loading} className="btn btn-success btn-lg">
            {loading ? 'Uploading...' : 'Upload Song'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ArtistAddSong;