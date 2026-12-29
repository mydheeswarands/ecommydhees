const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Payment = require('../models/Payment');
const asyncHandler = require('../utils/asyncHandler');
const { calculateTotals, generateOrderNumber } = require('../services/orderService');

exports.createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod, couponCode, notes, paymentDetails } = req.body;

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  let orderItemsInput = [];

  if (cart && cart.items.length > 0) {
    orderItemsInput = cart.items.filter((i) => i.product);
  } else if (Array.isArray(req.body.items) && req.body.items.length > 0) {
    for (const raw of req.body.items) {
      const prod = await Product.findById(raw.productId);
      if (prod) {
        orderItemsInput.push({
          product: prod,
          quantity: Number(raw.quantity) || 1,
          selectedColor: raw.selectedColor || '',
          selectedMaterial: raw.selectedMaterial || '',
          price: prod.price,
        });
      }
    }
  }

  if (orderItemsInput.length === 0) {
    res.status(400);
    throw new Error('Your cart is empty');
  }

  // Verify stock & prepare authoritative items from DB prices
  const orderItems = [];
  for (const item of orderItemsInput) {
    const product = await Product.findById(item.product._id || item.product);
    if (!product || !product.isActive) {
      res.status(404);
      throw new Error('One or more items in your cart are no longer available');
    }
    if (product.stock < item.quantity) {
      res.status(400);
      throw new Error(`Insufficient stock for ${product.name}. Only ${product.stock} left.`);
    }
    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.thumbnail || product.images?.[0] || '',
      price: product.price,
      quantity: item.quantity,
      selectedColor: item.selectedColor || product.colors?.[0]?.name || '',
      selectedMaterial: item.selectedMaterial || product.primaryMaterial,
    });
  }

  const totals = await calculateTotals(orderItems, couponCode);
  const orderNumber = generateOrderNumber();
  const isPaidOnline = paymentMethod !== 'COD';

  const order = await Order.create({
    orderNumber,
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    paymentMethod,
    paymentStatus: isPaidOnline ? 'Paid' : 'Pending',
    orderStatus: 'Confirmed',
    subtotal: totals.subtotal,
    discount: totals.discount,
    couponCode: totals.appliedCoupon ? totals.appliedCoupon.code : '',
    shippingFee: totals.shippingFee,
    tax: totals.tax,
    totalAmount: totals.totalAmount,
    trackingNumber: `WCTRK${Date.now().toString().slice(-8)}`,
    estimatedDelivery: '3 – 5 Business Days',
    notes: notes || '',
    statusHistory: [
      {
        status: 'Confirmed',
        message: isPaidOnline
          ? 'Order confirmed and payment verified.'
          : 'Order confirmed. Payment due on delivery.',
      },
    ],
  });

  // Create payment record
  const payment = await Payment.create({
    order: order._id,
    user: req.user._id,
    transactionId: `TXN-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    method: paymentMethod,
    amount: totals.totalAmount,
    status: isPaidOnline ? 'Completed' : 'Pending',
    meta: paymentDetails || {},
  });

  order.paymentId = payment._id;
  await order.save();

  // Atomically decrement inventory and increment sold count
  for (const item of orderItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity, soldCount: item.quantity },
    });
  }

  // Increment coupon usage
  if (totals.appliedCoupon) {
    totals.appliedCoupon.usedCount += 1;
    await totals.appliedCoupon.save();
  }

  // Clear user cart
  await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });

  res.status(201).json({ success: true, order, payment });
});

exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

exports.getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone').populate('paymentId');
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to view this order');
  }
  res.json({ success: true, order });
});

exports.trackOrder = asyncHandler(async (req, res) => {
  const query = req.params.orderNumber.trim();
  const order = await Order.findOne({
    $or: [{ orderNumber: query.toUpperCase() }, { trackingNumber: query.toUpperCase() }],
  }).select('orderNumber trackingNumber orderStatus paymentStatus paymentMethod estimatedDelivery statusHistory shippingAddress.city shippingAddress.state shippingAddress.pincode items totalAmount createdAt');

  if (!order) {
    res.status(404);
    throw new Error('No order found with that order number or tracking ID');
  }
  res.json({ success: true, order });
});

exports.getAllOrdersAdmin = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = status && status !== 'All' ? { orderStatus: status } : {};
  const orders = await Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus, message } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (orderStatus) {
    order.orderStatus = orderStatus;
    order.statusHistory.push({
      status: orderStatus,
      message: message || `Order status updated to ${orderStatus}.`,
    });
    if (orderStatus === 'Delivered' && order.paymentMethod === 'COD') {
      order.paymentStatus = 'Paid';
    }
  }
  if (paymentStatus) order.paymentStatus = paymentStatus;
  await order.save();
  res.json({ success: true, order });
});
