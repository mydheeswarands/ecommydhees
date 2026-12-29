const Product = require('../models/Product');
const Category = require('../models/Category');
const asyncHandler = require('../utils/asyncHandler');

exports.getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    material,
    color,
    rating,
    bestSeller,
    newArrival,
    featured,
    sort = 'popular',
    page = 1,
    limit = 12,
    includeInactive,
  } = req.query;

  const filter = {};
  if (!(includeInactive === 'true' && req.user?.role === 'admin')) {
    filter.isActive = true;
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ name: regex }, { description: regex }, { shortDescription: regex }, { primaryMaterial: regex }];
  }

  if (category) {
    const slugs = category.split(',').map((s) => s.trim().toLowerCase());
    const catDocs = await Category.find({ slug: { $in: slugs } }).select('_id');
    if (catDocs.length > 0) {
      filter.category = { $in: catDocs.map((c) => c._id) };
    } else if (slugs.every((s) => /^[0-9a-fA-F]{24}$/.test(s))) {
      filter.category = { $in: slugs };
    } else {
      return res.json({ success: true, products: [], total: 0, page: 1, pages: 1 });
    }
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
  }

  if (material) {
    const mats = material.split(',').map((m) => m.trim());
    filter.$and = filter.$and || [];
    filter.$and.push({
      $or: [{ primaryMaterial: { $in: mats } }, { materials: { $in: mats } }],
    });
  }

  if (color) {
    const cols = color.split(',').map((c) => new RegExp(c.trim(), 'i'));
    filter['colors.name'] = { $in: cols };
  }

  if (rating) {
    filter.rating = { $gte: Number(rating) };
  }

  if (bestSeller === 'true') filter.isBestSeller = true;
  if (newArrival === 'true') filter.isNewArrival = true;
  if (featured === 'true') filter.isFeatured = true;

  let sortObj = { soldCount: -1, createdAt: -1 };
  switch (sort) {
    case 'price_asc':
      sortObj = { price: 1 };
      break;
    case 'price_desc':
      sortObj = { price: -1 };
      break;
    case 'newest':
      sortObj = { createdAt: -1 };
      break;
    case 'rating':
      sortObj = { rating: -1, numReviews: -1 };
      break;
    case 'discount':
      sortObj = { discountPercent: -1 };
      break;
    default:
      sortObj = { soldCount: -1, rating: -1 };
  }

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(50, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter).populate('category', 'name slug').sort(sortObj).skip(skip).limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    total,
    page: pageNum,
    pages: Math.max(1, Math.ceil(total / limitNum)),
  });
});

exports.getProductFacets = asyncHandler(async (req, res) => {
  const [categories, allProducts] = await Promise.all([
    Category.find({ isActive: true }).sort({ displayOrder: 1, name: 1 }),
    Product.find({ isActive: true }).select('category primaryMaterial colors rating'),
  ]);

  const categoryCounts = {};
  const materialCounts = {};
  const colorCounts = {};
  const ratingCounts = { 4: 0, 3: 0, 2: 0, 1: 0 };

  allProducts.forEach((p) => {
    const cid = p.category?.toString();
    if (cid) categoryCounts[cid] = (categoryCounts[cid] || 0) + 1;

    if (p.primaryMaterial) {
      materialCounts[p.primaryMaterial] = (materialCounts[p.primaryMaterial] || 0) + 1;
    }

    (p.colors || []).forEach((c) => {
      if (c.name) {
        const key = c.name.split(' ').pop();
        colorCounts[key] = (colorCounts[key] || 0) + 1;
      }
    });

    if (p.rating >= 4) ratingCounts[4] += 1;
    if (p.rating >= 3) ratingCounts[3] += 1;
    if (p.rating >= 2) ratingCounts[2] += 1;
    if (p.rating >= 1) ratingCounts[1] += 1;
  });

  res.json({
    success: true,
    categories: categories.map((c) => ({
      _id: c._id,
      name: c.name,
      slug: c.slug,
      count: categoryCounts[c._id.toString()] || 0,
    })),
    materials: materialCounts,
    colors: colorCounts,
    ratings: ratingCounts,
    totalProducts: allProducts.length,
  });
});

exports.getProductBySlugOrId = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  let product;
  if (/^[0-9a-fA-F]{24}$/.test(idOrSlug)) {
    product = await Product.findById(idOrSlug).populate('category', 'name slug');
  } else {
    product = await Product.findOne({ slug: idOrSlug }).populate('category', 'name slug');
  }

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const related = await Product.find({
    category: product.category._id,
    _id: { $ne: product._id },
    isActive: true,
  })
    .populate('category', 'name slug')
    .limit(4);

  res.json({ success: true, product, related });
});

exports.createProduct = asyncHandler(async (req, res) => {
  const data = req.body;
  if (!data.slug && data.name) {
    data.slug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }
  if (!data.sku) {
    data.sku = `WC-${Date.now().toString().slice(-6)}`;
  }
  const product = await Product.create(data);
  const populated = await product.populate('category', 'name slug');
  res.status(201).json({ success: true, product: populated });
});

exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  Object.assign(product, req.body);
  await product.save();
  const populated = await product.populate('category', 'name slug');
  res.json({ success: true, product: populated });
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  await product.deleteOne();
  res.json({ success: true, message: 'Product deleted successfully' });
});

exports.updateStock = asyncHandler(async (req, res) => {
  const { stock, lowStockThreshold } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }
  if (stock !== undefined) product.stock = Math.max(0, Number(stock));
  if (lowStockThreshold !== undefined) product.lowStockThreshold = Math.max(0, Number(lowStockThreshold));
  await product.save();
  res.json({ success: true, product });
});
