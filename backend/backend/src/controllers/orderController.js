import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { toInr } from '../utils/helpers.js';
import { isObjectId } from '../middleware/validate.js';

const STATUSES = ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const ADDRESS_FIELDS = ['fullName', 'phone', 'street', 'city', 'state', 'pincode'];

// Stock wapas daalo (cancel / rollback par)
const restoreStock = (items) =>
  Promise.all(items.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } })));

// POST /api/orders
// Body: { shippingAddress, paymentMethod?, items? }
//  - items diye to "Buy Now" (sirf wahi items)
//  - items nahi diye to poora cart order hoga
export const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod = 'COD' } = req.body;

  if (!shippingAddress || ADDRESS_FIELDS.some((f) => !String(shippingAddress[f] ?? '').trim())) {
    throw new ApiError(400, `shippingAddress me ye fields zaroori hain: ${ADDRESS_FIELDS.join(', ')}`);
  }
  if (!['COD', 'ONLINE'].includes(paymentMethod)) throw new ApiError(400, 'paymentMethod COD ya ONLINE hona chahiye');

  const fromCart = !Array.isArray(req.body.items) || req.body.items.length === 0;
  let requested;

  if (fromCart) {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart || cart.items.length === 0) throw new ApiError(400, 'Cart khali hai');
    requested = cart.items.map((i) => ({ productId: i.product.toString(), quantity: i.quantity }));
  } else {
    requested = req.body.items.map((i) => ({ productId: i?.productId, quantity: Number(i?.quantity ?? 1) }));
  }

  // Duplicate products ko merge karo + validate
  const merged = new Map();
  for (const { productId, quantity } of requested) {
    if (!isObjectId(productId)) throw new ApiError(400, 'Items me valid productId do');
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      throw new ApiError(400, 'Har item ki quantity 1 se 99 ke beech ek poora number honi chahiye');
    }
    merged.set(String(productId), (merged.get(String(productId)) || 0) + quantity);
  }

  const products = await Product.find({ _id: { $in: [...merged.keys()] }, isActive: true });
  if (products.length !== merged.size) throw new ApiError(404, 'Kuch products ab available nahi hain');

  const orderItems = products.map((p) => ({
    product: p._id,
    title: p.title,
    thumbnail: p.thumbnail,
    unitPrice: toInr(p.price),
    quantity: merged.get(p._id.toString()),
  }));

  // Stock atomically kam karo (race condition se bachne ke liye conditional update)
  const reserved = [];
  try {
    for (const item of orderItems) {
      const result = await Product.updateOne(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } }
      );
      if (result.modifiedCount === 0) {
        throw new ApiError(409, `"${item.title}" ka itna stock available nahi hai`);
      }
      reserved.push(item);
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      totalAmount: orderItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    });

    if (fromCart) await Cart.updateOne({ user: req.user._id }, { $set: { items: [] } });

    res.status(201).json({ success: true, order });
  } catch (err) {
    await restoreStock(reserved); // jo stock kata tha wapas
    throw err;
  }
});

// GET /api/orders/my
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, count: orders.length, orders });
});

// GET /api/orders/:id  (apna order, ya admin)
export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) throw new ApiError(404, 'Order nahi mila');

  const ownerId = order.user._id.toString();
  if (ownerId !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Ye order tumhara nahi hai');
  }
  res.json({ success: true, order });
});

// PUT /api/orders/:id/cancel  (user, sirf placed/confirmed)
export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order nahi mila');
  if (order.user.toString() !== req.user._id.toString()) throw new ApiError(403, 'Ye order tumhara nahi hai');
  if (!['placed', 'confirmed'].includes(order.status)) {
    throw new ApiError(400, `${order.status} order cancel nahi ho sakta`);
  }

  order.status = 'cancelled';
  await order.save();
  await restoreStock(order.items);
  res.json({ success: true, order });
});

// ---------- Admin ----------

// GET /api/orders?status=&page=&limit=
export const getAllOrders = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 100);
  const filter = STATUSES.includes(req.query.status) ? { status: req.query.status } : {};

  const [orders, total] = await Promise.all([
    Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Order.countDocuments(filter),
  ]);
  res.json({ success: true, orders, total, page, pages: Math.ceil(total / limit) });
});

// PUT /api/orders/:id/status   { status, paymentStatus? }
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, paymentStatus } = req.body;
  if (status && !STATUSES.includes(status)) throw new ApiError(400, `status in me se ek ho: ${STATUSES.join(', ')}`);
  if (paymentStatus && !['pending', 'paid', 'failed'].includes(paymentStatus)) {
    throw new ApiError(400, 'paymentStatus pending, paid ya failed hona chahiye');
  }

  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order nahi mila');

  if (status && status !== order.status) {
    if (order.status === 'cancelled') throw new ApiError(400, 'Cancelled order ko dobara activate nahi kar sakte');
    if (status === 'cancelled') await restoreStock(order.items);
    order.status = status;
  }
  if (paymentStatus) order.paymentStatus = paymentStatus;

  await order.save();
  res.json({ success: true, order });
});
