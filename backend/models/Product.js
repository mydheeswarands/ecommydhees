const mongoose = require('mongoose');

const specificationSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: [true, 'Description is required'] },
    shortDescription: { type: String, default: '' },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    price: { type: Number, required: [true, 'Price is required'], min: 0 },
    originalPrice: { type: Number, required: [true, 'Original price is required'], min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 90 },
    images: [{ type: String, required: true }],
    thumbnail: { type: String, default: '' },
    colors: [
      {
        name: { type: String, required: true },
        hex: { type: String, required: true },
        image: { type: String, default: '' },
      },
    ],
    materials: [{ type: String }],
    primaryMaterial: {
      type: String,
      enum: ['Wood', 'Engineered Wood', 'Metal', 'Fabric', 'Leather', 'Velvet', 'Rattan'],
      default: 'Wood',
    },
    dimensions: {
      width: { type: String, default: '' },
      depth: { type: String, default: '' },
      height: { type: String, default: '' },
      weight: { type: String, default: '' },
    },
    features: [{ type: String }],
    specifications: [specificationSchema],
    faqs: [
      {
        question: { type: String, required: true },
        answer: { type: String, required: true },
      },
    ],
    stock: { type: Number, required: true, default: 20, min: 0 },
    lowStockThreshold: { type: Number, default: 5 },
    soldCount: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    isBestSeller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    warranty: { type: String, default: '1 Year Warranty' },
    deliveryDays: { type: String, default: '3 – 5 Business Days' },
  },
  { timestamps: true }
);

productSchema.pre('save', function (next) {
  if (this.originalPrice > this.price && this.originalPrice > 0) {
    this.discountPercent = Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  } else {
    this.discountPercent = 0;
  }
  if (!this.thumbnail && this.images && this.images.length > 0) {
    this.thumbnail = this.images[0];
  }
  next();
});

productSchema.index({ name: 'text', description: 'text', shortDescription: 'text', primaryMaterial: 'text' });

module.exports = mongoose.model('Product', productSchema);
