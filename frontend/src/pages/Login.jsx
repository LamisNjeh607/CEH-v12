// src/pages/Login.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Save user & token
      localStorage.setItem('user', JSON.stringify(data.user));
     

      const role = data.user?.role?.toLowerCase();

      // ROLE-BASED REDIRECTION
      if (role === 'admin') {
        navigate('/admin-dashboard');
      } 
      else if (role === 'artist') {
        navigate('/artist/dashboard');  // ← ARTIST GOES HERE
      } 
      else {
        navigate('/dashboard'); // regular user
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6 col-xl-5">
            <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
              <div
                className="text-white text-center py-5"
                style={{
                  background: 'linear-gradient(135deg, #1DB954, #1ed760)',
                }}
              >
                <h1 className="display-5 fw-bold mb-0">Welcome Back</h1>
                <p className="mb-0 opacity-90">Log in to your Spotify account</p>
              </div>

              <div className="card-body p-5">
                {error && (
                  <div className="alert alert-danger text-center fw-bold">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label fw-medium">Email</label>
                    <input
                      type="email"
                      className="form-control form-control-lg"
                      name="email"
                      placeholder="email@example.com"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-medium">Password</label>
                    <div className="input-group input-group-lg">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        className="form-control"
                        name="password"
                        placeholder="Enter your password"
                        required
                        value={formData.password}
                        onChange={handleChange}
                        disabled={loading}
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={loading}
                      >
                        <i className={showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'}></i>
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-lg w-100 text-white fw-bold mb-4"
                    style={{
                      background: 'linear-gradient(135deg, #1DB954, #1ed760)',
                      border: 'none',
                      padding: '14px',
                    }}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Logging in...
                      </>
                    ) : (
                      'Log In'
                    )}
                  </button>

                  <p className="text-center text-muted mb-0">
                    Don't have an account?{' '}
                    <a
                      href="/signup"
                      className="text-decoration-none fw-bold"
                      style={{ color: '#1DB954' }}
                    >
                      Sign up for Spotify
                    </a>
                  </p>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;