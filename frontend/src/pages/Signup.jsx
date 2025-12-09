// src/pages/Signup.jsx   (or wherever you have it)
import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    agree: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setError(''); // clear error when typing
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    // Basic validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (!formData.agree) {
      setError('You must agree to the terms');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/signup', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: formData.name.trim(),
    email: formData.email.toLowerCase(),
    password: formData.password,
  }),
});

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Signup failed');
      }

      // Success!
      setSuccess(true);
      setTimeout(() => {
        window.location.href = '/dashboard'; // redirect after 1.5 seconds
      }, 1500);

    } catch (err) {
      setError(err.message || 'Network error. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6 col-xl-5">
            <div className="card shadow-lg border-0 rounded-4">
              <div className="card-body p-5">

                <div className="text-center mb-5">
                  <h2 className="fw-bold text-dark mb-2">Create Your Account</h2>
                  <p className="text-muted">It's free and only takes a minute</p>
                </div>

                {/* Success Message */}
                {success && (
                  <div className="alert alert-success text-center">
                    Account created successfully! Redirecting to login...
                  </div>
                )}

                {/* Error Message */}
                {error && (
                  <div className="alert alert-danger text-center">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label fw-medium">Full Name</label>
                    <input
                      type="text"
                      className="form-control form-control-lg"
                      name="name"
                      placeholder="John Doe"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-medium">Email Address</label>
                    <input
                      type="email"
                      className="form-control form-control-lg"
                      name="email"
                      placeholder="you@example.com"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      disabled={loading}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-medium">Password</label>
                    <div className="input-group input-group-lg">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        className="form-control"
                        name="password"
                        placeholder="At least 8 characters"
                        required
                        minLength={8}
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
                        <i className={showPassword ? "bi bi-eye-slash" : "bi bi-eye"}></i>
                      </button>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-medium">Confirm Password</label>
                    <div className="input-group input-group-lg">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        className="form-control"
                        name="confirmPassword"
                        required
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        disabled={loading}
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        disabled={loading}
                      >
                        <i className={showConfirmPassword ? "bi bi-eye-slash" : "bi bi-eye"}></i>
                      </button>
                    </div>
                  </div>

                  <div className="form-check mb-4">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="agree"
                      name="agree"
                      required
                      checked={formData.agree}
                      onChange={handleChange}
                      disabled={loading}
                    />
                    <label className="form-check-label text-muted" htmlFor="agree">
                      I agree to the <a href="#" className="text-decoration-none">Terms</a> and{' '}
                      <a href="#" className="text-decoration-none">Privacy Policy</a>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-lg w-100 text-white fw-bold"
                    style={{
                      background: 'linear-gradient(135deg, #1DB954, #1ed760)',
                      border: 'none',
                      padding: '14px'
                    }}
                  >
                    {loading ? 'Creating Account...' : 'Sign Up for Spotify'}
                  </button>
                </form>

                <p className="text-center mt-4 text-muted">
                  Already have an account?{' '}
                  <a href="/login" className="fw-bold text-success text-decoration-none">
                    Sign in
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;