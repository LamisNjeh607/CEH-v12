// src/pages/AdminEditSong.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

const AdminEditSong = () => {
  const { id } = useParams(); // song ID
  const navigate = useNavigate();

  const [song, setSong] = useState(null);
  const [title, setTitle] = useState('');
  const [newCover, setNewCover] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  useEffect(() => {
    const fetchSong = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/songs/${id}`);
        const data = await res.json();
        if (data.success) {
          setSong(data.song);
          setTitle(data.song.title);
          setPreview(data.song.coverUrl ? `${API_BASE_URL}/${data.song.coverUrl.startsWith('/') ? data.song.coverUrl.slice(1) : data.song.coverUrl}` : '');
        }
      } catch (err) {
        alert('Failed to load song');
      } finally {
        setLoading(false);
      }
    };
    fetchSong();
  }, [id]);

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewCover(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim()) return alert('Title is required');

    setSaving(true);
    const formData = new FormData();
    formData.append('title', title.trim());
    if (newCover) formData.append('cover', newCover);

    try {
      const res = await fetch(`${API_BASE_URL}/api/songs/${id}`, {
        method: 'PUT',
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        alert('Song updated!');
        navigate(-1); // go back
      } else {
        alert('Update failed');
      }
    } catch (err) {
      alert('Error updating song');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this song permanently?')) return;

    setDeleting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/songs/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        alert('Song deleted!');
        navigate(-1);
      } else {
        alert('Delete failed');
      }
    } catch (err) {
      alert('Error deleting song');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <div className="text-center py-5 text-white"><div className="spinner-border text-success" /></div>;

  return (
    <div className="min-vh-100 bg-dark text-white py-5">
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-5">
          <Link to={-1} className="btn btn-outline-success">Back</Link>
          <h1 className="display-5">Edit Song</h1>
          <div />
        </div>

        <div className="row justify-content-center">
          <div className="col-lg-6">
            <form onSubmit={handleSave} className="bg-black p-5 rounded shadow">
              <div className="mb-4">
                <label className="form-label fw-bold">Song Title</label>
                <input
                  type="text"
                  className="form-control bg-secondary text-white border-0"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4 text-center">
                <label className="form-label fw-bold d-block">Cover Image</label>
                {preview && (
                  <img src={preview} alt="Cover" className="rounded mb-3" style={{ width: '280px', height: '280px', objectFit: 'cover' }} />
                )}
                <input type="file" accept="image/*" onChange={handleCoverChange} className="form-control bg-secondary text-white" />
                <small className="text-muted">Leave empty to keep current cover</small>
              </div>

              <div className="d-flex gap-3">
                <button type="submit" disabled={saving} className="btn btn-warning btn-lg flex-fill">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button type="button" onClick={handleDelete} disabled={deleting} className="btn btn-danger btn-lg flex-fill">
                  {deleting ? 'Deleting...' : 'Delete Song'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminEditSong;