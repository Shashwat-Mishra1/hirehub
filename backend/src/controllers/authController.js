const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendError } = require('../middlewares/error');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// POST /api/v1/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const user = await User.create({ name, email, password, role });

    res.status(201).json({
      success: true,
      data: { _id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// POST /api/v1/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // password has select:false, so we ask for it explicitly
    const user = await User.findOne({ email }).select('+password');

    // same message for both cases: do not reveal which emails exist
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
          if (user.isActive === false) {
      return res.status(403).json({ success: false, message: 'Account is deactivated. Contact the admin.' });
    }
    }

    res.json({
      success: true,
      data: {
        token: signToken(user),
        user: { _id: user._id, name: user.name, email: user.email, role: user.role },
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// GET /api/v1/auth/me  (protected)
exports.me = (req, res) => {
  res.json({ success: true, data: req.user });
};

// PUT /api/v1/auth/change-password
exports.changePassword = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(req.body.currentPassword))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }
    user.password = req.body.newPassword;     // the pre-save hook hashes it
    await user.save();
    res.json({ success: true, message: 'Password changed' });
  } catch (err) { sendError(res, err); }
};