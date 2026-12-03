import { Router } from 'express';
import {
  createOrder, getMyOrders, getOrder, cancelOrder, getAllOrders, updateOrderStatus,
} from '../controllers/orderController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { validateObjectIdParam } from '../middleware/validate.js';

const router = Router();
router.use(protect);

router.post('/', createOrder);
router.get('/my', getMyOrders); // /:id se pehle
router.get('/', adminOnly, getAllOrders);
router.get('/:id', validateObjectIdParam(), getOrder);
router.put('/:id/cancel', validateObjectIdParam(), cancelOrder);
router.put('/:id/status', adminOnly, validateObjectIdParam(), updateOrderStatus);

export default router;
