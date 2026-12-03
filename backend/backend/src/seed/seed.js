// Usage:
//   npm run seed          -> dummyjson se categories + products import, admin user banata hai
//   npm run seed:destroy  -> products + categories delete (users/orders safe rehte hain)
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import User from '../models/User.js';

// Frontend ki categoryData.js wali images
const CATEGORY_IMAGES = {
  beauty: 'photo-1522337360788-8b13dee7a37e',
  fragrances: 'photo-1541643600914-78b084683601',
  furniture: 'photo-1555041469-a586c61ea9bc',
  groceries: 'photo-1542838132-92c53300491e',
  'home-decoration': 'photo-1513519245088-0e12902e5a38',
  'kitchen-accessories': 'photo-1556911220-e15b29be8c8f',
  laptops: 'photo-1517336714731-489689fd1ca8',
  'mens-shirts': 'photo-1602810318383-e386cc2a3ccf',
  'mens-shoes': 'photo-1542291026-7eec264c27ff',
  'mens-watches': 'photo-1524805444758-089113d48a6d',
  'mobile-accessories': 'photo-1584438784894-089d6a62b8fa',
  motorcycle: 'photo-1558981806-ec527fa84c39',
  'skin-care': 'photo-1556228720-195a672e8a03',
  smartphones: 'photo-1511707171634-5f897ff02aa9',
  'sports-accessories': 'photo-1517649763962-0c623066013b',
  sunglasses: 'photo-1511499767150-a48a237f0083',
  tablets: 'photo-1544244015-0df4b3ffc6b0',
  tops: 'photo-1503342217505-b0a15ec3261c',
  vehicle: 'photo-1503376780353-7e6692767b70',
  'womens-bags': 'photo-1584917865442-de89df76afd3',
  'womens-dresses': 'photo-1539109136881-3be0616acf4b',
  'womens-jewellery': 'photo-1515562141207-7a88fb7ce338',
  'womens-shoes': 'photo-1543163521-1bf539c55dd2',
  'womens-watches': 'photo-1522335789203-aabd1fc54bc9',
};
const imageFor = (slug) =>
  CATEGORY_IMAGES[slug] ? `https://images.unsplash.com/${CATEGORY_IMAGES[slug]}?w=300&auto=format&fit=crop&q=60` : '';

const getJson = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.json();
};

const createAdmin = async () => {
  const { ADMIN_NAME = 'Admin', ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return console.log('ADMIN_EMAIL/ADMIN_PASSWORD set nahi hain, admin skip');

  const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (existing) {
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      await existing.save();
    }
    return console.log(`Admin pehle se hai: ${ADMIN_EMAIL}`);
  }
  await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin' });
  console.log(`Admin ban gaya: ${ADMIN_EMAIL}`);
};

const importData = async () => {
  console.log('dummyjson se data la raha hu...');
  const categories = await getJson('https://dummyjson.com/products/categories');
  const { products } = await getJson('https://dummyjson.com/products?limit=0');

  await Category.deleteMany();
  await Product.deleteMany();

  await Category.insertMany(
    categories.map((c) => ({ slug: c.slug, name: c.name, image: imageFor(c.slug) }))
  );

  await Product.insertMany(
    products.map((p) => ({
      title: p.title,
      description: p.description,
      category: p.category,
      price: p.price,
      discountPercentage: p.discountPercentage,
      rating: p.rating,
      stock: p.stock ?? 50,
      brand: p.brand || '',
      sku: p.sku,
      thumbnail: p.thumbnail,
      images: p.images || [],
      tags: p.tags || [],
    }))
  );

  console.log(`${categories.length} categories aur ${products.length} products import ho gaye`);
  await createAdmin();
};

const destroyData = async () => {
  await Product.deleteMany();
  await Category.deleteMany();
  console.log('Products aur categories delete ho gaye');
};

(async () => {
  await connectDB();
  try {
    if (process.argv.includes('--destroy')) await destroyData();
    else await importData();
  } catch (err) {
    console.error('Seed fail:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
