const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { createPaymentIntent, getPayments } = require('../controllers/paymentController');

const router = express.Router();

router.use(protect);
router.post('/intent', createPaymentIntent);
router.get('/', getPayments);

module.exports = router;
