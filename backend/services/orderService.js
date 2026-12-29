const Coupon = require('../models/Coupon');

const calculateTotals = async (items, couponCode = '') => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  let discount = 0;
  let appliedCoupon = null;

  if (couponCode && couponCode.trim()) {
    const coupon = await Coupon.findOne({
      code: couponCode.trim().toUpperCase(),
      isActive: true,
      expiresAt: { $gt: new Date() },
    });

    if (!coupon) {
      const err = new Error('Invalid or expired coupon code');
      err.statusCode = 400;
      throw err;
    }
    if (coupon.usedCount >= coupon.usageLimit) {
      const err = new Error('Coupon usage limit has been reached');
      err.statusCode = 400;
      throw err;
    }
    if (subtotal < coupon.minOrderAmount) {
      const err = new Error(`Minimum order amount of ₹${coupon.minOrderAmount.toLocaleString('en-IN')} required for this coupon`);
      err.statusCode = 400;
      throw err;
    }

    if (coupon.discountType === 'percentage') {
      discount = Math.round((subtotal * coupon.discountValue) / 100);
      if (coupon.maxDiscountAmount > 0 && discount > coupon.maxDiscountAmount) {
        discount = coupon.maxDiscountAmount;
      }
    } else {
      discount = Math.min(coupon.discountValue, subtotal);
    }
    appliedCoupon = coupon;
  }

  const discountedSubtotal = Math.max(0, subtotal - discount);
  const shippingFee = discountedSubtotal === 0 ? 0 : discountedSubtotal >= 15000 ? 0 : 499;
  const tax = 0; // Prices are inclusive of all taxes per Indian retail UI
  const totalAmount = discountedSubtotal + shippingFee + tax;

  return { subtotal, discount, shippingFee, tax, totalAmount, appliedCoupon };
};

const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `WC-${datePart}-${rand}`;
};

module.exports = { calculateTotals, generateOrderNumber };
