// backend/routes/userRoutes.js
import express from 'express';
import User from '../models/User.js';

const router = express.Router();

// GET all users (for admin dashboard)
router.get('/', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json({ success: true, users });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// NEW: Toggle user between "user" and "artist" (Admin only)
router.put('/:id/role', async (req, res) => {
  try {
    const { role } = req.body;

    // Validate role
    if (!role || !['user', 'artist'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be "user" or "artist"',
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prevent changing admin role via this endpoint
    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot modify admin role using this action',
      });
    }

    // Update role
    user.role = role;
    await user.save();

    res.json({
      success: true,
      message: `User role updated to ${role.toUpperCase()}`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Optional: Keep old make-admin route if you still want to promote to admin separately
// (e.g. from a different button or page)
router.put('/:id/make-admin', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Prevent demoting the last admin
    if (user.role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' });
      if (adminCount === 1) {
        return res.status(400).json({
          success: false,
          message: 'Cannot demote the last admin',
        });
      }
    }

    user.role = user.role === 'admin' ? 'user' : 'admin';
    await user.save();

    res.json({
      success: true,
      message: `User is now ${user.role.toUpperCase()}`,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Error in make-admin:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;