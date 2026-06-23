import { Router } from 'express';
import {
  createInquiry,
  listInquiries,
  updateInquiry,
  convertInquiry,
  deleteInquiry,
} from '../controllers/inquiry.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../utils/constants.js';

const router = Router();

// Public lead capture
router.post('/', createInquiry);

// CRM management
router.use(protect);
router.get('/', authorize(ROLES.ADMIN, ROLES.STAFF), listInquiries);
router.patch('/:id', authorize(ROLES.ADMIN, ROLES.STAFF), updateInquiry);
router.post('/:id/convert', authorize(ROLES.ADMIN, ROLES.STAFF), convertInquiry);
router.delete('/:id', authorize(ROLES.ADMIN), deleteInquiry);

export default router;
