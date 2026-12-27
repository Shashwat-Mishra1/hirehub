const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { sendError } = require('../middlewares/error');
const { parsePagination, escapeRegex } = require('../utils/apiFeatures');
const { removeAvatar, removeFile } = require('../middlewares/upload');

// PUT /api/v1/users/profile
exports.updateProfile = async (req, res) => {
  try {
    ['name', 'headline', 'company'].forEach((field) => {
      if (req.body[field] !== undefined) req.user[field] = req.body[field];
    });
    await req.user.save();
    res.json({ success: true, data: req.user });
  } catch (err) { sendError(res, err); }
};

// PUT /api/v1/users/avatar
exports.updateAvatar = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Please choose an image' });
    removeAvatar(req.user.avatar);                 // delete the old picture
    req.user.avatar = req.file.filename;
    await req.user.save();
    res.json({ success: true, data: req.user });
  } catch (err) { sendError(res, err); }
};

/* ---------- admin only ---------- */

// GET /api/v1/users?search=&role=&page=&limit=
exports.listUsers = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.search) {
      const rx = new RegExp(escapeRegex(req.query.search), 'i');
      filter.$or = [{ name: rx }, { email: rx }];
    }
    const [data, total] = await Promise.all([
      User.find(filter).sort('-createdAt').skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);
    res.json({ success: true, data, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } });
  } catch (err) { sendError(res, err); }
};

// PATCH /api/v1/users/:id   { role?, isActive? }
exports.adminUpdateUser = async (req, res) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'You cannot change your own account here' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (req.body.role !== undefined) {
      if (!['candidate', 'recruiter', 'admin'].includes(req.body.role)) {
        return res.status(400).json({ success: false, message: 'Invalid role' });
      }
      user.role = req.body.role;
    }
    if (typeof req.body.isActive === 'boolean') user.isActive = req.body.isActive;

    await user.save();
    res.json({ success: true, data: user });
  } catch (err) { sendError(res, err); }
};

// DELETE /api/v1/users/:id   (also deletes their jobs, applications and files)
exports.deleteUser = async (req, res) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'You cannot delete yourself' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const jobIds = await Job.find({ postedBy: user._id }).distinct('_id');
    const filter = { $or: [{ job: { $in: jobIds } }, { candidate: user._id }] };
    const apps = await Application.find(filter).select('resume');
    apps.forEach((a) => removeFile(a.resume));
    await Application.deleteMany(filter);
    await Job.deleteMany({ postedBy: user._id });
    removeAvatar(user.avatar);
    await user.deleteOne();

    res.json({ success: true, message: 'User and their data deleted' });
  } catch (err) { sendError(res, err); }
};