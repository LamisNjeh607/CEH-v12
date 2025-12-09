// src/pages/AdminEditArtist.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

const AdminEditArtist = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [currentImage, setCurrentImage] = useState('');
  const [newImage, setNewImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  // Fetch current artist data
  useEffect(() => {
    const fetchArtist = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/artists/${id}`);
        const data = await res.json();
        if (data.success) {
          setName(data.artist.name || '');
          setCurrentImage(data.artist.image || '');
          const imageUrl = data.artist.image
            ? `${API_BASE_URL}/${data.artist.image.startsWith('/') ? data.artist.image.slice(1) : data.artist.image}`
            : '';
          setPreview(imageUrl);
        }
      } catch (err) {
        alert('Failed to load artist');
      } finally {
        setLoading(false);
      }
    };
    fetchArtist();
  }, [id]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return alert('Name is required');

    setSaving(true);
    const formData = new FormData();
    formData.append('name', name.trim());
    if (newImage) formData.append('image', newImage);

    try {
      const res = await fetch(`${API_BASE_URL}/api/artists/${id}`, {
        method: 'PUT',
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        alert('Artist updated successfully!');
        navigate(`/admin/artist/${id}`);
      } else {
        alert(data.message || 'Update failed');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating artist');
    } finally {
      setSaving(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="text-center py-5 text-white min-vh-100 d-flex align-items-center justify-content-center">
        <div>
          <div className="spinner-border text-warning" style={{ width: '3rem', height: '3rem' }} />
          <h2 className="mt-4">Loading artist...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-dark text-white py-5">
      <div className="container">
        <Link to={`/admin/artist/${id}`} className="btn btn-outline-success mb-4">
          Back to Artist
        </Link>

        <h1 className="display-5 mb-5">Edit Artist</h1>

        <div className="row justify-content-center">
          <div className="col-lg-6">
            <form onSubmit={handleSubmit} className="bg-black p-5 rounded shadow">
              {/* Artist Name */}
              <div className="mb-4">
                <label className="form-label fw-bold">Artist Name</label>
                <input
                  type="text"
                  className="form-control bg-secondary text-white border-0"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Enter artist name"
                />
              </div>

              {/* Artist Photo */}
              <div className="mb-4 text-center">
                <label className="form-label fw-bold d-block">Artist Photo</label>
                {preview && (
                  <img
                    src={preview}
                    alt="Current/Preview"
                    className="rounded shadow mb-3"
                    style={{ width: '280px', height: '280px', objectFit: 'cover' }}
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="form-control bg-secondary text-white"
                />
                <small className="text-muted">Leave empty to keep current photo</small>
              </div>

              {/* Buttons */}
              <div className="d-flex gap-3 mt-5">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-warning btn-lg flex-fill fw-bold"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <Link
                  to={`/admin/artist/${id}`}
                  className="btn btn-secondary btn-lg flex-fill fw-bold"
                >
                  Cancel
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminEditArtist;