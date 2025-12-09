// src/pages/AddArtist.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AddArtist = () => {
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return alert('Name required');

    setLoading(true);
    const formData = new FormData();
    formData.append('name', name);
    formData.append('bio', bio);
    if (image) formData.append('image', image);
    
    // 💡 NOTE: You can add a static or mocked userId here if needed for Option B
    // formData.append('userId', '60f9b3f3b4e9e30015b6d41a'); 

    try {
      const res = await fetch(`${API_URL}/api/artists/add`, {
        method: 'POST',
        body: formData
      });

      const data = await res.json();

      if (data.success) {
        alert('Artist added!');
        navigate('/admin-dashboard');
      } else {
        alert(data.message);
      }
    } catch (err) {
      alert('Upload failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 bg-dark text-white d-flex align-items-center">
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-6">
            <div className="card bg-black border-success">
              <div className="card-body p-5">
                <h2 className="text-center mb-4">Add New Artist</h2>

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label>Artist Name</label>
                    <input
                      type="text"
                      className="form-control bg-dark text-white border-secondary"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label>Bio (Optional)</label>
                    <textarea
                      className="form-control bg-dark text-white border-secondary"
                      rows="4"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                    />
                  </div>

                  <div className="mb-4">
                    <label>Artist Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="form-control bg-dark text-white"
                      onChange={(e) => setImage(e.target.files[0])}
                    />
                  </div>

                  <div className="d-grid">
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn btn-success btn-lg"
                    >
                      {loading ? 'Adding...' : 'Add Artist'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddArtist;