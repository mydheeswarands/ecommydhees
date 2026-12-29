const ContactMessage = require('../models/ContactMessage');
const Newsletter = require('../models/Newsletter');
const asyncHandler = require('../utils/asyncHandler');

exports.submitContact = asyncHandler(async (req, res) => {
  const { fullName, email, phone, subject, message } = req.body;
  const entry = await ContactMessage.create({ fullName, email, phone, subject, message });
  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out! Our team will get back to you within 24 hours.',
    entry,
  });
});

exports.subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    res.status(400);
    throw new Error('Please enter a valid email address');
  }
  const existing = await Newsletter.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.json({ success: true, message: 'You are already subscribed to WoodCraft updates!' });
  }
  await Newsletter.create({ email: email.toLowerCase() });
  res.status(201).json({
    success: true,
    message: 'Subscribed! Enjoy exclusive offers and design inspiration in your inbox.',
  });
});
