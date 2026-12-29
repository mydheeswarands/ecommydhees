const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
  createOrder,
  getMyOrders,
  getOrderById,
  trackOrder,
  getAllOrdersAdmin,
  updateOrderStatus,
} = require('../controllers/orderController');

const router = express.Router();

router.get('/track/:orderNumber', trackOrder);
router.use(protect);
router.post('/', createOrder);
router.get('/my-orders', getMyOrders);
router.get('/admin/all', adminOnly, getAllOrdersAdmin);
router.get('/:id', getOrderById);
router.patch('/:id/status', adminOnly, updateOrderStatus);

module.exports = router;
