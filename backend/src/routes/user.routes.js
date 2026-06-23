import { Router } from 'express';
import {
  getPublicTeam,
  listUsers,
  listStaff,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getWorkload,
} from '../controllers/user.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../utils/constants.js';

const router = Router();

// Public
router.get('/team', getPublicTeam);

// Authenticated
router.use(protect);

router.get('/staff', authorize(ROLES.ADMIN, ROLES.STAFF), listStaff);
router.get('/:id/workload', authorize(ROLES.ADMIN, ROLES.STAFF), getWorkload);

// Admin-only management
router.get('/', authorize(ROLES.ADMIN), listUsers);
router.post('/', authorize(ROLES.ADMIN), createUser);
router.get('/:id', authorize(ROLES.ADMIN), getUser);
router.patch('/:id', authorize(ROLES.ADMIN), updateUser);
router.delete('/:id', authorize(ROLES.ADMIN), deleteUser);

export default router;
