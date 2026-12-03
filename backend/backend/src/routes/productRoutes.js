import { Router } from 'express';
import {
  getProducts, getProductsByCategory, getProduct,
  createProduct, updateProduct, deleteProduct,
} from '../controllers/productController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { validateObjectIdParam } from '../middleware/validate.js';

const router = Router();

router.get('/', getProducts);
router.get('/category/:slug', getProductsByCategory); // /:id se pehle rakhna zaroori hai
router.get('/:id', validateObjectIdParam(), getProduct);

router.post('/', protect, adminOnly, createProduct);
router.put('/:id', protect, adminOnly, validateObjectIdParam(), updateProduct);
router.delete('/:id', protect, adminOnly, validateObjectIdParam(), deleteProduct);

export default router;
