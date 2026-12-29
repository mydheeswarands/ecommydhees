const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const {
  getUploadStatus,
  uploadSingleImage,
  uploadMultipleImages,
  deleteImage,
} = require('../controllers/uploadController');

const router = express.Router();

router.use(protect, adminOnly);
router.get('/status', getUploadStatus);
router.post('/', upload.single('image'), uploadSingleImage);
router.post('/multiple', upload.array('images', 6), uploadMultipleImages);
router.delete('/', deleteImage);

module.exports = router;
