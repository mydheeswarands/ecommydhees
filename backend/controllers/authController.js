const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  username: user.username,
  email: user.email,
  phone: user.phone,
  avatar: user.avatar,
  role: user.role,
  isActive: user.isActive,
  addresses: user.addresses,
  createdAt: user.createdAt,
});

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    res.status(409);
    throw new Error('An account with this email already exists');
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    phone: phone || '',
    role: 'customer',
  });

  const token = generateToken(user._id, user.role);
  res.status(201).json({
    success: true,
    token,
    user: sanitizeUser(user),
  });
});

exports.login = asyncHandler(async (req, res) => {
  const identifier = (req.body.email || req.body.username || '').trim().toLowerCase();
  const { password } = req.body;

  const user = await User.findOne({
    $or: [{ email: identifier }, { username: identifier }],
  }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid username/email or password');
  }
  if (!user.isActive) {
    res.status(403);
    throw new Error('Your account has been deactivated. Contact support.');
  }

  const token = generateToken(user._id, user.role);
  res.json({
    success: true,
    token,
    user: sanitizeUser(user),
  });
});

exports.getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: sanitizeUser(req.user) });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.name = req.body.name || user.name;
  user.phone = req.body.phone !== undefined ? req.body.phone : user.phone;
  user.avatar = req.body.avatar !== undefined ? req.body.avatar : user.avatar;

  if (req.body.newPassword) {
    if (!req.body.currentPassword || !(await user.matchPassword(req.body.currentPassword))) {
      res.status(400);
      throw new Error('Current password is incorrect');
    }
    user.password = req.body.newPassword;
  }

  await user.save();
  res.json({ success: true, user: sanitizeUser(user) });
});
