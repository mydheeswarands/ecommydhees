const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    eyebrow: { type: String, default: '', trim: true },
    image: {
      type: String,
      default: '',
      required: function () {
        return this.placement !== 'announcement';
      },
    },
    ctaText: { type: String, default: 'Shop Now' },
    ctaLink: { type: String, default: '/shop' },
    secondaryCtaText: { type: String, default: '' },
    secondaryCtaLink: { type: String, default: '' },
    placement: {
      type: String,
      enum: ['hero', 'featured', 'promo', 'announcement'],
      default: 'hero',
    },
    displayOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Banner', bannerSchema);
