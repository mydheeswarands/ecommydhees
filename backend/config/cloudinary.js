const path = require('path');
const dotenv = require('dotenv');
const cloudinary = require('cloudinary').v2;

const ENV_PATH = path.resolve(__dirname, '..', '.env');

const hasKeys = () =>
  Boolean(
    process.env.CLOUDINARY_URL ||
      (process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET)
  );

const reloadEnvIfMissing = () => {
  if (!hasKeys()) {
    dotenv.config({ path: ENV_PATH, override: true });
  }
};

const configureCloudinary = () => {
  reloadEnvIfMissing();

  if (process.env.CLOUDINARY_URL) {
    cloudinary.config({ secure: true });
    return true;
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (cloudName && apiKey && apiSecret) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
    return true;
  }
  return false;
};

const isCloudinaryConfigured = () => {
  reloadEnvIfMissing();
  return hasKeys();
};

configureCloudinary();

module.exports = { cloudinary, configureCloudinary, isCloudinaryConfigured };
