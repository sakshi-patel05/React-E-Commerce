import mongoose from 'mongoose';
import ApiError from '../utils/ApiError.js';

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isEmail = (v) => typeof v === 'string' && emailRe.test(v.trim());
export const isObjectId = (v) => mongoose.Types.ObjectId.isValid(v);

// URL param ko validate karo
export const validateObjectIdParam = (name = 'id') => (req, res, next) => {
  if (!isObjectId(req.params[name])) return next(new ApiError(400, `Invalid ${name}`));
  next();
};

// required fields check
export const requireFields = (...fields) => (req, res, next) => {
  const missing = fields.filter((f) => {
    const v = req.body?.[f];
    return v === undefined || v === null || (typeof v === 'string' && !v.trim());
  });
  if (missing.length) return next(new ApiError(400, `Ye fields zaroori hain: ${missing.join(', ')}`));
  next();
};
