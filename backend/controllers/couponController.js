const Coupon = require('../models/Coupon');
const asyncHandler = require('../utils/asyncHandler');

exports.validateCoupon = asyncHandler(async (req, res) => {
  const { code, orderAmount } = req.body;
  if (!code) {
    res.status(400);
    throw new Error('Please enter a coupon code');
  }
  const coupon = await Coupon.findOne({
    code: code.trim().toUpperCase(),
    isActive: true,
    expiresAt: { $gt: new Date() },
  });
  if (!coupon) {
    res.status(404);
    throw new Error('Invalid or expired coupon code');
  }
  if (coupon.usedCount >= coupon.usageLimit) {
    res.status(400);
    throw new Error('Coupon usage limit reached');
  }
  const subtotal = Number(orderAmount) || 0;
  if (subtotal < coupon.minOrderAmount) {
    res.status(400);
    throw new Error(`Minimum order of ₹${coupon.minOrderAmount.toLocaleString('en-IN')} required`);
  }

  let discount =
    coupon.discountType === 'percentage'
      ? Math.round((subtotal * coupon.discountValue) / 100)
      : coupon.discountValue;
  if (coupon.discountType === 'percentage' && coupon.maxDiscountAmount > 0) {
    discount = Math.min(discount, coupon.maxDiscountAmount);
  }
  discount = Math.min(discount, subtotal);

  res.json({
    success: true,
    coupon: {
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount: discount,
    },
  });
});

exports.getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ success: true, coupons });
});

exports.createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create({ ...req.body, code: req.body.code.toUpperCase() });
  res.status(201).json({ success: true, coupon });
});

exports.updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!coupon) {
    res.status(404);
    throw new Error('Coupon not found');
  }
  res.json({ success: true, coupon });
});

exports.deleteCoupon = asyncHandler(async (req, res) => {
  await Coupon.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Coupon deleted' });
});
