const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { getCart, addToCart, syncCart, updateCartItem, removeFromCart, clearCart } = require('../controllers/cartController');

const router = express.Router();

router.use(protect);
router.get('/', getCart);
router.post('/', addToCart);
router.post('/sync', syncCart);
router.put('/:itemId', updateCartItem);
router.delete('/clear', clearCart);
router.delete('/:itemId', removeFromCart);

module.exports = router;
