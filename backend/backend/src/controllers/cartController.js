import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { toInr } from '../utils/helpers.js';
import { isObjectId } from '../middleware/validate.js';

const MAX_QTY = 99;

const parseQty = (value, fallback = 1) => {
  const q = value === undefined ? fallback : Number(value);
  if (!Number.isInteger(q) || q < 1 || q > MAX_QTY) {
    throw new ApiError(400, `Quantity 1 se ${MAX_QTY} ke beech ek poora number hona chahiye`);
  }
  return q;
};

const getOrCreateCart = async (userId) =>
  (await Cart.findOne({ user: userId })) || (await Cart.create({ user: userId, items: [] }));

// Cart ko frontend-friendly format me badlo (INR prices ke saath)
const formatCart = async (cart) => {
  await cart.populate('items.product', 'title thumbnail price discountPercentage stock isActive category');
  // Deleted / inactive products ko saaf karo
  const validItems = cart.items.filter((i) => i.product && i.product.isActive);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }
  const items = validItems.map((i) => {
    const unitPrice = toInr(i.product.price);
    return {
      product: i.product,
      quantity: i.quantity,
      unitPrice,
      lineTotal: unitPrice * i.quantity,
    };
  });
  return {
    id: cart._id,
    items,
    totalItems: items.reduce((n, i) => n + i.quantity, 0),
    subtotal: items.reduce((n, i) => n + i.lineTotal, 0),
  };
};

// GET /api/cart
export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  res.json({ success: true, cart: await formatCart(cart) });
});

// POST /api/cart   { productId, quantity }
export const addToCart = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  if (!isObjectId(productId)) throw new ApiError(400, 'Valid productId do');
  const quantity = parseQty(req.body.quantity, 1);

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) throw new ApiError(404, 'Product nahi mila');

  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find((i) => i.product.toString() === productId);
  const newQty = (existing ? existing.quantity : 0) + quantity;

  if (newQty > product.stock) throw new ApiError(400, `Sirf ${product.stock} piece stock me hain`);

  if (existing) existing.quantity = newQty;
  else cart.items.push({ product: product._id, quantity });

  await cart.save();
  res.status(201).json({ success: true, cart: await formatCart(cart) });
});

// PUT /api/cart/:productId   { quantity }
export const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!isObjectId(productId)) throw new ApiError(400, 'Invalid productId');
  const quantity = parseQty(req.body.quantity);

  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.find((i) => i.product.toString() === productId);
  if (!item) throw new ApiError(404, 'Ye product cart me nahi hai');

  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new ApiError(404, 'Product ab available nahi hai');
  if (quantity > product.stock) throw new ApiError(400, `Sirf ${product.stock} piece stock me hain`);

  item.quantity = quantity;
  await cart.save();
  res.json({ success: true, cart: await formatCart(cart) });
});

// DELETE /api/cart/:productId
export const removeCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!isObjectId(productId)) throw new ApiError(400, 'Invalid productId');

  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter((i) => i.product.toString() !== productId);
  await cart.save();
  res.json({ success: true, cart: await formatCart(cart) });
});

// DELETE /api/cart
export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  await cart.save();
  res.json({ success: true, cart: await formatCart(cart) });
});
