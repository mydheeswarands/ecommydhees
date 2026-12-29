const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const {
  getProducts,
  getProductFacets,
  getProductBySlugOrId,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
} = require('../controllers/productController');

const router = express.Router();

router.get('/', getProducts);
router.get('/facets', getProductFacets);
router.get('/:idOrSlug', getProductBySlugOrId);
router.post('/', protect, adminOnly, createProduct);
router.put('/:id', protect, adminOnly, updateProduct);
router.patch('/:id/stock', protect, adminOnly, updateStock);
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
