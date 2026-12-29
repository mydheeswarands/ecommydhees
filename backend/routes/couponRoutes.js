const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { validateCoupon, getCoupons, createCoupon, updateCoupon, deleteCoupon } = require('../controllers/couponController');

const router = express.Router();

router.post('/validate', validateCoupon);
router.use(protect, adminOnly);
router.get('/', getCoupons);
router.post('/', createCoupon);
router.put('/:id', updateCoupon);
router.delete('/:id', deleteCoupon);

module.exports = router;
