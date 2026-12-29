const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
  getDashboardOverview,
  getCustomers,
  toggleCustomerStatus,
  getSalesReport,
  getMessages,
} = require('../controllers/adminController');

const router = express.Router();

router.use(protect, adminOnly);
router.get('/overview', getDashboardOverview);
router.get('/customers', getCustomers);
router.patch('/customers/:id/toggle', toggleCustomerStatus);
router.get('/reports', getSalesReport);
router.get('/messages', getMessages);

module.exports = router;
