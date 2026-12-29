const Payment = require('../models/Payment');
const asyncHandler = require('../utils/asyncHandler');

exports.createPaymentIntent = asyncHandler(async (req, res) => {
  const { amount, method } = req.body;
  res.json({
    success: true,
    intent: {
      id: `INTENT-${Date.now()}`,
      amount: Number(amount),
      currency: 'INR',
      method,
      status: 'ready',
      provider: 'WoodCraft Pay (Test Gateway)',
    },
  });
});

exports.getPayments = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { user: req.user._id };
  const payments = await Payment.find(filter)
    .populate('order', 'orderNumber orderStatus totalAmount')
    .populate('user', 'name email')
    .sort({ createdAt: -1 });
  res.json({ success: true, payments });
});
