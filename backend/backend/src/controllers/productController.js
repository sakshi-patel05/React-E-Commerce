import Product from '../models/Product.js';
import Category from '../models/Category.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { pick, escapeRegex } from '../utils/helpers.js';

const WRITABLE = [
  'title', 'description', 'category', 'price', 'discountPercentage', 'rating',
  'stock', 'brand', 'sku', 'thumbnail', 'images', 'tags', 'isActive',
];
const SORTABLE = ['price', 'rating', 'title', 'createdAt', 'discountPercentage'];

// Common list logic: search + filter + sort + pagination
const listProducts = async (req, res, forcedCategory) => {
  const { search, q, minPrice, maxPrice, sortBy, order } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 30, 1), 100);

  const filter = { isActive: true };

  const category = forcedCategory || req.query.category;
  if (category) filter.category = String(category).toLowerCase();

  const term = (search || q || '').toString().trim();
  if (term) {
    const rx = new RegExp(escapeRegex(term), 'i');
    filter.$or = [{ title: rx }, { description: rx }, { brand: rx }, { category: rx }, { tags: rx }];
  }

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const sortField = SORTABLE.includes(sortBy) ? sortBy : 'createdAt';
  const sortDir = order === 'asc' ? 1 : -1;
  const sort = { [sortField]: sortDir, _id: 1 };

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    total,
    page,
    limit,
    skip: (page - 1) * limit,
    pages: Math.ceil(total / limit),
  });
};

// GET /api/products?search=&category=&minPrice=&maxPrice=&sortBy=&order=&page=&limit=
export const getProducts = asyncHandler((req, res) => listProducts(req, res));

// GET /api/products/category/:slug   (dummyjson jaisa)
export const getProductsByCategory = asyncHandler((req, res) => listProducts(req, res, req.params.slug));

// GET /api/products/:id
export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, isActive: true });
  if (!product) throw new ApiError(404, 'Product nahi mila');
  res.json({ success: true, product });
});

// POST /api/products  (admin)
export const createProduct = asyncHandler(async (req, res) => {
  const data = pick(req.body, WRITABLE);

  // Category pehle se exist na kare to apne aap bana do
  if (data.category) {
    const slug = String(data.category).toLowerCase().trim();
    await Category.updateOne(
      { slug },
      { $setOnInsert: { slug, name: slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) } },
      { upsert: true }
    );
  }

  const product = await Product.create(data);
  res.status(201).json({ success: true, product });
});

// PUT /api/products/:id  (admin)
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, pick(req.body, WRITABLE), {
    new: true,
    runValidators: true,
  });
  if (!product) throw new ApiError(404, 'Product nahi mila');
  res.json({ success: true, product });
});

// DELETE /api/products/:id  (admin)
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, 'Product nahi mila');
  res.json({ success: true, message: 'Product delete ho gaya' });
});
