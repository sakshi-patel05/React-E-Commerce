import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { createContact, getContacts, markRead, deleteContact } from '../controllers/contactController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { validateObjectIdParam } from '../middleware/validate.js';

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Bahut zyada messages bheje, thodi der baad try karo' },
});

router.post('/', contactLimiter, createContact);
router.get('/', protect, adminOnly, getContacts);
router.put('/:id/read', protect, adminOnly, validateObjectIdParam(), markRead);
router.delete('/:id', protect, adminOnly, validateObjectIdParam(), deleteContact);

export default router;
