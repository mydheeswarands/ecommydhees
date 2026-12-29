const { cloudinary, configureCloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const asyncHandler = require('../utils/asyncHandler');

const uploadBufferToCloudinary = (buffer, folder = 'woodcraft-furniture') =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });

exports.getUploadStatus = asyncHandler(async (_req, res) => {
  const configured = isCloudinaryConfigured();
  res.json({
    success: true,
    configured,
    cloudName: configured ? process.env.CLOUDINARY_CLOUD_NAME || 'configured via CLOUDINARY_URL' : null,
  });
});

exports.uploadSingleImage = asyncHandler(async (req, res) => {
  if (!isCloudinaryConfigured()) {
    res.status(503);
    throw new Error(
      'Cloudinary is not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to backend/.env and restart the server.'
    );
  }
  configureCloudinary();

  if (!req.file) {
    res.status(400);
    throw new Error('Please choose an image file to upload');
  }

  const folder = req.body.folder || 'woodcraft-furniture/products';
  const result = await uploadBufferToCloudinary(req.file.buffer, folder);

  res.status(201).json({
    success: true,
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
  });
});

exports.uploadMultipleImages = asyncHandler(async (req, res) => {
  if (!isCloudinaryConfigured()) {
    res.status(503);
    throw new Error(
      'Cloudinary is not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to backend/.env and restart the server.'
    );
  }
  configureCloudinary();

  const files = req.files || [];
  if (files.length === 0) {
    res.status(400);
    throw new Error('Please select at least one image file');
  }

  const folder = req.body.folder || 'woodcraft-furniture/products';
  const results = await Promise.all(files.map((f) => uploadBufferToCloudinary(f.buffer, folder)));

  res.status(201).json({
    success: true,
    images: results.map((r) => ({
      url: r.secure_url,
      publicId: r.public_id,
      width: r.width,
      height: r.height,
    })),
  });
});

exports.deleteImage = asyncHandler(async (req, res) => {
  const { publicId } = req.body;
  if (!publicId) {
    res.status(400);
    throw new Error('publicId is required');
  }
  if (!isCloudinaryConfigured()) {
    res.status(503);
    throw new Error('Cloudinary is not configured');
  }
  configureCloudinary();
  const result = await cloudinary.uploader.destroy(publicId);
  res.json({ success: true, result });
});
