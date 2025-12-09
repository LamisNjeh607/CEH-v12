// src/pages/CreateArtistProfile.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const CreateArtistProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    image: null
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image') {
      setFormData(prev => ({ ...prev, image: files[0] }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const user = JSON.parse(localStorage.getItem('user') || 'null');
      if (!user) {
        navigate('/login');
        return;
      }

      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('bio', formData.bio);
      formDataToSend.append('userId', user.id);
      
      if (formData.image) {
        formDataToSend.append('image', formData.image);
      }

      const res = await fetch(`${API_URL}/api/artists/add`, {
        method: 'POST',
        body: formDataToSend,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to create artist profile');
      }

      if (data.success) {
        navigate('/artist/dashboard');
      } else {
        throw new Error('Failed to create artist profile');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 bg-dark text-white d-flex align-items-center justify-content-center py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6">
            <div className="card bg-dark border-secondary shadow-lg">
              <div className="card-header bg-success text-white text-center py-4">
                <h2 className="mb-0">Create Your Artist Profile</h2>
                <p className="mb-0 mt-2">Complete your artist profile to get started</p>
              </div>
              
              <div className="card-body p-4 p-md-5">
                {error && (
                  <div className="alert alert-danger text-center">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-4">
                    <label className="form-label fw-semibold">Artist Name *</label>
                    <input
                      type="text"
                      className="form-control form-control-lg bg-black border-secondary text-white"
                      name="name"
                      placeholder="Enter your artist name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold">Bio</label>
                    <textarea
                      className="form-control bg-black border-secondary text-white"
                      name="bio"
                      rows="4"
                      placeholder="Tell us about your music..."
                      value={formData.bio}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold">Profile Image</label>
                    <input
                      type="file"
                      className="form-control bg-black border-secondary text-white"
                      name="image"
                      accept="image/*"
                      onChange={handleChange}
                      disabled={loading}
                    />
                    <div className="form-text text-white-50">
                      Optional: Upload a profile picture
                    </div>
                  </div>

                  <div className="d-grid gap-2">
                    <button
                      type="submit"
                      disabled={loading || !formData.name.trim()}
                      className="btn btn-success btn-lg fw-bold py-3"
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Creating Profile...
                        </>
                      ) : (
                        'Create Artist Profile'
                      )}
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => navigate('/login')}
                      className="btn btn-outline-light btn-lg"
                    >
                      Back to Login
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

export default CreateArtistProfile;