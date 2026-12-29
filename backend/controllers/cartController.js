const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');

const findProductByIdOrSlug = async (productId, slug) => {
  if (productId && mongoose.Types.ObjectId.isValid(productId)) {
    const byId = await Product.findById(productId);
    if (byId) return byId;
  }
  if (slug) {
    return Product.findOne({ slug });
  }
  return null;
};

const populateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name slug price originalPrice discountPercent thumbnail images stock category primaryMaterial',
    populate: { path: 'category', select: 'name slug' },
  });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  // Remove orphaned products
  cart.items = cart.items.filter((i) => i.product);
  const subtotal = cart.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const itemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);
  return { _id: cart._id, items: cart.items, subtotal, itemCount };
};

exports.getCart = asyncHandler(async (req, res) => {
  const cart = await populateCart(req.user._id);
  res.json({ success: true, cart });
});

exports.addToCart = asyncHandler(async (req, res) => {
  const { productId, productSlug, quantity = 1, selectedColor = '', selectedMaterial = '' } = req.body;
  const product = await findProductByIdOrSlug(productId, productSlug);
  if (!product || !product.isActive) {
    res.status(404);
    throw new Error('Product not found');
  }
  if (product.stock < 1) {
    res.status(400);
    throw new Error('This product is currently out of stock');
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const resolvedColor = selectedColor || product.colors?.[0]?.name || '';
  const resolvedMaterial = selectedMaterial || product.materials?.[0] || product.primaryMaterial;

  const existing = cart.items.find(
    (item) =>
      item.product.toString() === product._id.toString() &&
      item.selectedColor === resolvedColor &&
      item.selectedMaterial === resolvedMaterial
  );

  if (existing) {
    const newQty = Math.min(product.stock, existing.quantity + Number(quantity));
    existing.quantity = newQty;
    existing.price = product.price;
  } else {
    cart.items.push({
      product: product._id,
      quantity: Math.min(product.stock, Math.max(1, Number(quantity))),
      selectedColor: resolvedColor,
      selectedMaterial: resolvedMaterial,
      price: product.price,
    });
  }

  await cart.save();
  const populated = await populateCart(req.user._id);
  res.json({ success: true, cart: populated });
});

exports.syncCart = asyncHandler(async (req, res) => {
  const incomingItems = Array.isArray(req.body.items) ? req.body.items : [];
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  for (const raw of incomingItems) {
    const product = await findProductByIdOrSlug(raw.productId, raw.productSlug);
    if (!product || !product.isActive || product.stock < 1) continue;

    const resolvedColor = raw.selectedColor || product.colors?.[0]?.name || '';
    const resolvedMaterial = raw.selectedMaterial || product.materials?.[0] || product.primaryMaterial;
    const qty = Math.max(1, Number(raw.quantity) || 1);

    const existing = cart.items.find(
      (item) =>
        item.product.toString() === product._id.toString() &&
        item.selectedColor === resolvedColor &&
        item.selectedMaterial === resolvedMaterial
    );

    if (existing) {
      existing.quantity = Math.min(product.stock, existing.quantity + qty);
      existing.price = product.price;
    } else {
      cart.items.push({
        product: product._id,
        quantity: Math.min(product.stock, qty),
        selectedColor: resolvedColor,
        selectedMaterial: resolvedMaterial,
        price: product.price,
      });
    }
  }

  await cart.save();
  const populated = await populateCart(req.user._id);
  res.json({ success: true, cart: populated });
});

exports.updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  const item = cart.items.id(req.params.itemId);
  if (!item) {
    res.status(404);
    throw new Error('Cart item not found');
  }

  const product = await Product.findById(item.product);
  if (Number(quantity) <= 0) {
    cart.items = cart.items.filter((i) => i._id.toString() !== req.params.itemId);
  } else {
    if (product && Number(quantity) > product.stock) {
      res.status(400);
      throw new Error(`Only ${product.stock} unit(s) available in stock`);
    }
    item.quantity = Number(quantity);
    if (product) item.price = product.price;
  }

  await cart.save();
  const populated = await populateCart(req.user._id);
  res.json({ success: true, cart: populated });
});

exports.removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = cart.items.filter((i) => i._id.toString() !== req.params.itemId);
    await cart.save();
  }
  const populated = await populateCart(req.user._id);
  res.json({ success: true, cart: populated });
});

exports.clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } }, { upsert: true });
  res.json({ success: true, cart: { items: [], subtotal: 0, itemCount: 0 } });
});
