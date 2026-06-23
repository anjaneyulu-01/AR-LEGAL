import { Router } from 'express';
import {
  adminDashboard,
  staffDashboard,
  clientDashboard,
} from '../controllers/dashboard.controller.js';
import { getRecentActivity } from '../services/activity.service.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ok } from '../utils/ApiResponse.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../utils/constants.js';

const router = Router();
router.use(protect);

router.get('/admin', authorize(ROLES.ADMIN), adminDashboard);
router.get('/staff', authorize(ROLES.ADMIN, ROLES.STAFF), staffDashboard);
router.get('/client', authorize(ROLES.CLIENT), clientDashboard);

router.get(
  '/activity',
  authorize(ROLES.ADMIN),
  asyncHandler(async (req, res) => {
    const data = await getRecentActivity(parseInt(req.query.limit, 10) || 30);
    return ok(res, data, 'Recent activity');
  })
);

export default router;
