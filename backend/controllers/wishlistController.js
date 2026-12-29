const Wishlist = require('../models/Wishlist');
const asyncHandler = require('../utils/asyncHandler');

const getPopulatedWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId }).populate({
    path: 'products',
    select: 'name slug price originalPrice discountPercent thumbnail images rating numReviews stock category colors materials primaryMaterial',
    populate: { path: 'category', select: 'name slug' },
  });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, products: [] });
  }
  return wishlist;
};

exports.getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getPopulatedWishlist(req.user._id);
  res.json({ success: true, products: wishlist.products });
});

exports.toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) {
    wishlist = new Wishlist({ user: req.user._id, products: [] });
  }

  const index = wishlist.products.findIndex((p) => p.toString() === productId);
  let added = false;
  if (index >= 0) {
    wishlist.products.splice(index, 1);
  } else {
    wishlist.products.push(productId);
    added = true;
  }

  await wishlist.save();
  const populated = await getPopulatedWishlist(req.user._id);
  res.json({ success: true, added, products: populated.products });
});
