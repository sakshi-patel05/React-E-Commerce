import Category from '../models/Category.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { pick } from '../utils/helpers.js';

// GET /api/categories
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ slug: 1 });
  res.json({ success: true, count: categories.length, categories });
});

// POST /api/categories (admin)
export const createCategory = asyncHandler(async (req, res) => {
  const data = pick(req.body, ['slug', 'name', 'image']);
  if (!data.slug) throw new ApiError(400, 'slug zaroori hai');
  if (!data.name) data.name = data.slug;
  const category = await Category.create(data);
  res.status(201).json({ success: true, category });
});

// PUT /api/categories/:slug (admin)
export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findOneAndUpdate(
    { slug: req.params.slug.toLowerCase() },
    pick(req.body, ['name', 'image']),
    { new: true, runValidators: true }
  );
  if (!category) throw new ApiError(404, 'Category nahi mili');
  res.json({ success: true, category });
});

// DELETE /api/categories/:slug (admin) - jab tak products hain tab tak delete nahi hoga
export const deleteCategory = asyncHandler(async (req, res) => {
  const slug = req.params.slug.toLowerCase();
  if (await Product.exists({ category: slug })) {
    throw new ApiError(409, 'Is category me products hain, pehle unhe hatao ya dusri category me daalo');
  }
  const category = await Category.findOneAndDelete({ slug });
  if (!category) throw new ApiError(404, 'Category nahi mili');
  res.json({ success: true, message: 'Category delete ho gayi' });
});
