const Category = require('../models/Category');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');

exports.getCategories = asyncHandler(async (req, res) => {
  const filter = req.query.all === 'true' ? {} : { isActive: true };
  const [categories, counts] = await Promise.all([
    Category.find(filter).sort({ displayOrder: 1, name: 1 }),
    Product.aggregate([{ $match: { isActive: true } }, { $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);

  const countMap = {};
  counts.forEach((c) => {
    countMap[c._id?.toString()] = c.count;
  });

  const enriched = categories.map((cat) => ({
    ...cat.toObject(),
    productCount: countMap[cat._id.toString()] || 0,
  }));

  res.json({ success: true, categories: enriched });
});

exports.createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, displayOrder, isActive } = req.body;
  const slug =
    req.body.slug ||
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  const category = await Category.create({ name, slug, description, image, displayOrder, isActive });
  res.status(201).json({ success: true, category });
});

exports.updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }
  res.json({ success: true, category });
});

exports.deleteCategory = asyncHandler(async (req, res) => {
  const linked = await Product.countDocuments({ category: req.params.id });
  if (linked > 0) {
    res.status(400);
    throw new Error(`Cannot delete category with ${linked} linked product(s). Reassign them first.`);
  }
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }
  res.json({ success: true, message: 'Category deleted' });
});
