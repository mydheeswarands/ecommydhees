const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { getBanners, createBanner, updateBanner, deleteBanner } = require('../controllers/bannerController');

const router = express.Router();

router.get('/', getBanners);
router.post('/', protect, adminOnly, createBanner);
router.put('/:id', protect, adminOnly, updateBanner);
router.delete('/:id', protect, adminOnly, deleteBanner);

module.exports = router;
