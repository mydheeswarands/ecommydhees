const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
  getProductReviews,
  addOrUpdateReview,
  getAllReviewsAdmin,
  toggleReviewApproval,
  deleteReview,
} = require('../controllers/reviewController');

const router = express.Router();

router.get('/admin/all', protect, adminOnly, getAllReviewsAdmin);
router.patch('/:id/toggle', protect, adminOnly, toggleReviewApproval);
router.delete('/:id', protect, adminOnly, deleteReview);
router.get('/product/:productId', getProductReviews);
router.post('/product/:productId', protect, addOrUpdateReview);

module.exports = router;
