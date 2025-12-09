// src/pages/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [isNavOpen, setIsNavOpen] = useState(true);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  // Protect route - only admin
  useEffect(() => {
    if (!currentUser || currentUser.role !== 'admin') {
      navigate('/dashboard');
    }
  }, [currentUser, navigate]);

  // Fetch all users
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch('http://localhost:4000/api/users');
        const data = await res.json();

        if (data.success) {
          setUsers(data.users);
        } else {
          setError('Failed to load users');
        }
      } catch (err) {
        setError('Server is offline');
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const toggleNav = () => setIsNavOpen(!isNavOpen);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Updated function: Toggle between 'user' and 'artist'
  const toggleArtistRole = async (userId, currentRole) => {
    if (currentRole === 'admin') {
      alert('Cannot modify admin role from here.');
      return;
    }

    const isArtist = currentRole === 'artist';
    const newRole = isArtist ? 'user' : 'artist';

    if (!window.confirm(
      `Are you sure you want to ${isArtist ? 'remove artist privileges from' : 'grant artist privileges to'} this user?`
    )) return;

    try {
      const res = await fetch(`http://localhost:4000/api/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: newRole }),
      });

      const data = await res.json();

      if (data.success) {
        setUsers(users.map(u =>
          u._id === userId ? { ...u, role: newRole } : u
        ));
        alert(`User is now a ${newRole.toUpperCase()}!`);
      } else {
        alert(data.message || 'Failed to update role');
      }
    } catch (err) {
      console.error(err);
      alert('Error connecting to server');
    }
  };

  const totalUsers = users.length;
  const adminCount = users.filter(u => u.role === 'admin').length;
  const artistCount = users.filter(u => u.role === 'artist').length;
  const newToday = users.filter(u => {
    const today = new Date();
    const created = new Date(u.createdAt);
    return created.toDateString() === today.toDateString();
  }).length;

  return (
    <>
      <header>
        <div className="logosec">
          <div className="logo">Spotify Admin</div>
          <img
            src="https://media.geeksforgeeks.org/wp-content/uploads/20221210182541/Untitled-design-(30).png"
            className="icn menuicn"
            alt="menu"
            onClick={toggleNav}
          />
        </div>

        <div className="searchbar">
          <input type="text" placeholder="Search users..." />
          <div className="searchbtn">
            <img
              src="https://media.geeksforgeeks.org/wp-content/uploads/20221210180758/Untitled-design-(28).png"
              className="icn srchicn"
              alt="search"
            />
          </div>
        </div>

        <div className="message">
          <div className="circle"></div>
          <img
            src="https://media.geeksforgeeks.org/wp-content/uploads/20221210183322/8.png"
            className="icn"
            alt=""
          />
          <div className="dp">
            <img
              src="https://media.geeksforgeeks.org/wp-content/uploads/20221210180014/profile-removebg-preview.png"
              className="dpicn"
              alt="profile"
            />
          </div>
        </div>
      </header>

      <div className="main-container">
        <div className={`navcontainer ${!isNavOpen ? 'navclose' : ''}`}>
          <nav className="nav">
            <div className="nav-upper-options">
              <div className="nav-option option1">
                <img src="https://media.geeksforgeeks.org/wp-content/uploads/20221210182148/Untitled-design-(29).png" className="nav-img" alt="dashboard" />
                <h3>Dashboard</h3>
              </div>

              <div className="nav-option option2">
                <img src="https://media.geeksforgeeks.org/wp-content/uploads/20221210183322/9.png" className="nav-img" alt="users" />
                <h3>Users</h3>
              </div>

              <Link to="/admin/all-artists" className="nav-option option3">
                <img src="https://media.geeksforgeeks.org/wp-content/uploads/20221210183320/5.png" className="nav-img" alt="add artist" />
                <h3>Add Artist</h3>
              </Link>

              <Link to="/admin/all-artists" className="nav-option option4">
                <img src="https://media.geeksforgeeks.org/wp-content/uploads/20221210183321/6.png" className="nav-img" alt="artists" />
                <h3>All Artists</h3>
              </Link>

              <div className="nav-option option6">
                <img src="https://media.geeksforgeeks.org/wp-content/uploads/20221210183320/4.png" className="nav-img" alt="settings" />
                <h3>Settings</h3>
              </div>

              <div
                className="nav-option logout"
                onClick={() => {
                  localStorage.removeItem('user');
                  navigate('/login');
                }}
              >
                <img src="https://media.geeksforgeeks.org/wp-content/uploads/20221210183321/7.png" className="nav-img" alt="logout" />
                <h3>Logout</h3>
              </div>
            </div>
          </nav>
        </div>

        <div className="main">
          <div className="searchbar2">
            <input type="text" placeholder="Search..." />
            <div className="searchbtn">
              <img src="https://media.geeksforgeeks.org/wp-content/uploads/20221210180758/Untitled-design-(28).png" className="icn srchicn" alt="search" />
            </div>
          </div>

          <div className="box-container">
            <div className="box box1">
              <div className="text">
                <h2 className="topic-heading">{totalUsers}</h2>
                <h2 className="topic">Total Users</h2>
              </div>
              <img src="https://media.geeksforgeeks.org/wp-content/uploads/20221210184645/Untitled-design-(31).png" alt="users" />
            </div>

            <div className="box box2">
              <div className="text">
                <h2 className="topic-heading">{newToday}</h2>
                <h2 className="topic">New Today</h2>
              </div>
              <img src="https://media.geeksforgeeks.org/wp-content/uploads/20221210185030/14.png" alt="new" />
            </div>

            <div className="box box3">
              <div className="text">
                <h2 className="topic-heading">{artistCount}</h2>
                <h2 className="topic">Artists</h2>
              </div>
              <img src="https://media.geeksforgeeks.org/wp-content/uploads/20221210185029/13.png" alt="artists" />
            </div>

            <div className="box box4">
              <div className="text">
                <h2 className="topic-heading">{adminCount}</h2>
                <h2 className="topic">Admins</h2>
              </div>
              <img src="https://media.geeksforgeeks.org/wp-content/uploads/20221210184645/Untitled-design-(32).png" alt="admins" />
            </div>
          </div>

          <div className="report-container">
            <div className="report-header">
              <h1 className="recent-Articles">All Users ({totalUsers})</h1>
              <button className="view" onClick={() => window.location.reload()}>
                Refresh
              </button>
            </div>

            <div className="report-body">
              {loading ? (
                <div className="text-center py-5"><h3>Loading users...</h3></div>
              ) : error ? (
                <div className="text-center py-5 text-danger"><h3>{error}</h3></div>
              ) : users.length === 0 ? (
                <div className="text-center py-5"><h3>No users found</h3></div>
              ) : (
                <>
                  <div className="report-topic-heading">
                    <h3 className="t-op">Name</h3>
                    <h3 className="t-op">Email</h3>
                    <h3 className="t-op">Role</h3>
                    <h3 className="t-op">Joined</h3>
                    <h3 className="t-op">Actions</h3>
                  </div>

                  <div className="items">
                    {users.map((user) => (
                      <div className="item1" key={user._id}>
                        <h3 className="t-op-nextlvl">{user.name || 'N/A'}</h3>
                        <h3 className="t-op-nextlvl">{user.email}</h3>
                        <h3 className="t-op-nextlvl">
                          <span className={`label-tag ${
                            user.role === 'admin' ? 'admin-tag' :
                            user.role === 'artist' ? 'artist-tag' : 'user-tag'
                          }`}>
                            {user.role.toUpperCase()}
                          </span>
                        </h3>
                        <h3 className="t-op-nextlvl">{formatDate(user.createdAt)}</h3>
                        <h3 className="t-op-nextlvl">
                          {user.role === 'admin' ? (
                            <span className="text-muted">Protected</span>
                          ) : (
                            <button
                              onClick={() => toggleArtistRole(user._id, user.role)}
                              className="btn btn-sm"
                              style={{
                                backgroundColor: user.role === 'artist' ? '#dc3545' : '#28a745',
                                color: 'white',
                                padding: '6px 12px',
                                border: 'none',
                                borderRadius: '4px',
                                fontSize: '12px',
                              }}
                            >
                              {user.role === 'artist' ? 'Remove Artist' : 'Make Artist'}
                            </button>
                          )}
                        </h3>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;