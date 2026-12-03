import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signToken } from '../utils/token.js';
import { isEmail } from '../middleware/validate.js';
import { pick } from '../utils/helpers.js';

const sendAuth = (res, status, user) =>
  res.status(status).json({ success: true, token: signToken(user._id), user });

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!isEmail(email)) throw new ApiError(400, 'Valid email do');
  if (typeof password !== 'string' || password.length < 6) {
    throw new ApiError(400, 'Password kam se kam 6 characters ka hona chahiye');
  }
  if (await User.findOne({ email: email.toLowerCase().trim() })) {
    throw new ApiError(409, 'Is email se account pehle se bana hua hai');
  }

  // role yahan se set nahi hota - hamesha 'user'
  const user = await User.create({ name, email, password, phone });
  sendAuth(res, 201, user);
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!isEmail(email) || !password) throw new ApiError(400, 'Email aur password dono do');

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Email ya password galat hai');
  }
  sendAuth(res, 200, user);
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// PUT /api/auth/me   (name, phone, addresses)
export const updateMe = asyncHandler(async (req, res) => {
  Object.assign(req.user, pick(req.body, ['name', 'phone', 'addresses']));
  await req.user.save();
  res.json({ success: true, user: req.user });
});

// PUT /api/auth/change-password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
    throw new ApiError(400, 'Current password aur naya password (min 6 chars) do');
  }
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) throw new ApiError(401, 'Current password galat hai');

  user.password = newPassword;
  await user.save();
  sendAuth(res, 200, user);
});
