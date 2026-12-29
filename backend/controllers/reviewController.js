const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const asyncHandler = require('../utils/asyncHandler');

const recalcProductRating = async (productId) => {
  const stats = await Review.aggregate([
    { $match: { product: productId, isApproved: true } },
    { $group: { _id: '$product', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      rating: Number(stats[0].avgRating.toFixed(1)),
      numReviews: stats[0].count,
    });
  }
};

exports.getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId, isApproved: true }).sort({ createdAt: -1 });
  res.json({ success: true, reviews });
});

exports.addOrUpdateReview = asyncHandler(async (req, res) => {
  const { rating, title, comment } = req.body;
  const product = await Product.findById(req.params.productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const purchased = await Order.exists({
    user: req.user._id,
    'items.product': product._id,
    orderStatus: { $ne: 'Cancelled' },
  });

  const review = await Review.findOneAndUpdate(
    { product: product._id, user: req.user._id },
    {
      userName: req.user.name,
      rating: Number(rating),
      title: title || '',
      comment,
      isVerifiedPurchase: Boolean(purchased),
      isApproved: true,
    },
    { new: true, upsert: true, runValidators: true }
  );

  await recalcProductRating(product._id);
  res.status(201).json({ success: true, review });
});

exports.getAllReviewsAdmin = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate('product', 'name slug thumbnail')
    .populate('user', 'name email')
    .sort({ createdAt: -1 });
  res.json({ success: true, reviews });
});

exports.toggleReviewApproval = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }
  review.isApproved = !review.isApproved;
  await review.save();
  await recalcProductRating(review.product);
  res.json({ success: true, review });
});

exports.deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }
  await recalcProductRating(review.product);
  res.json({ success: true, message: 'Review deleted' });
});
