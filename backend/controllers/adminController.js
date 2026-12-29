const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Category = require('../models/Category');
const Review = require('../models/Review');
const Coupon = require('../models/Coupon');
const ContactMessage = require('../models/ContactMessage');
const asyncHandler = require('../utils/asyncHandler');

exports.getDashboardOverview = asyncHandler(async (req, res) => {
  const [
    totalRevenueAgg,
    totalOrders,
    totalProducts,
    totalCustomers,
    lowStockProducts,
    recentOrders,
    statusBreakdown,
    monthlySales,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
    Order.countDocuments(),
    Product.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Product.find({ $expr: { $lte: ['$stock', '$lowStockThreshold'] } })
      .populate('category', 'name')
      .sort({ stock: 1 })
      .limit(8),
    Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(6),
    Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
  ]);

  const [pendingReviews, activeCoupons, newMessages] = await Promise.all([
    Review.countDocuments({ isApproved: false }),
    Coupon.countDocuments({ isActive: true }),
    ContactMessage.countDocuments({ status: 'New' }),
  ]);

  res.json({
    success: true,
    stats: {
      totalRevenue: totalRevenueAgg[0]?.total || 0,
      totalOrders,
      totalProducts,
      totalCustomers,
      lowStockCount: lowStockProducts.length,
      pendingReviews,
      activeCoupons,
      newMessages,
    },
    lowStockProducts,
    recentOrders,
    statusBreakdown,
    monthlySales,
  });
});

exports.getCustomers = asyncHandler(async (req, res) => {
  const customers = await User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 });
  const orderStats = await Order.aggregate([
    { $match: { orderStatus: { $ne: 'Cancelled' } } },
    { $group: { _id: '$user', orderCount: { $sum: 1 }, totalSpent: { $sum: '$totalAmount' } } },
  ]);
  const statMap = {};
  orderStats.forEach((s) => {
    statMap[s._id.toString()] = s;
  });

  const enriched = customers.map((c) => ({
    ...c.toObject(),
    orderCount: statMap[c._id.toString()]?.orderCount || 0,
    totalSpent: statMap[c._id.toString()]?.totalSpent || 0,
  }));

  res.json({ success: true, customers: enriched });
});

exports.toggleCustomerStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role === 'admin') {
    res.status(404);
    throw new Error('Customer not found');
  }
  user.isActive = !user.isActive;
  await user.save();
  res.json({ success: true, user });
});

exports.getSalesReport = asyncHandler(async (req, res) => {
  const [byCategory, topProducts, totalStats] = await Promise.all([
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'productDoc',
        },
      },
      { $unwind: { path: '$productDoc', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'categories',
          localField: 'productDoc.category',
          foreignField: '_id',
          as: 'catDoc',
        },
      },
      { $unwind: { path: '$catDoc', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { $ifNull: ['$catDoc.name', 'Furniture'] },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          units: { $sum: '$items.quantity' },
        },
      },
      { $sort: { revenue: -1 } },
    ]),
    Product.find().populate('category', 'name').sort({ soldCount: -1 }).limit(8),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalOrders: { $sum: 1 },
          avgOrderValue: { $avg: '$totalAmount' },
        },
      },
    ]),
  ]);

  res.json({
    success: true,
    summary: totalStats[0] || { totalRevenue: 0, totalOrders: 0, avgOrderValue: 0 },
    byCategory,
    topProducts,
    totalCategories: await Category.countDocuments(),
  });
});

exports.getMessages = asyncHandler(async (req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 });
  res.json({ success: true, messages });
});
