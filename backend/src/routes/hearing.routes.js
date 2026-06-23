import { Router } from 'express';
import {
  listHearings,
  getTodayHearings,
  createHearing,
  updateHearing,
  deleteHearing,
} from '../controllers/hearing.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../utils/constants.js';

const router = Router();
router.use(protect);

router.get('/', listHearings);
router.get('/today', authorize(ROLES.ADMIN, ROLES.STAFF), getTodayHearings);
router.post('/', authorize(ROLES.ADMIN, ROLES.STAFF), createHearing);
router.patch('/:id', authorize(ROLES.ADMIN, ROLES.STAFF), updateHearing);
router.delete('/:id', authorize(ROLES.ADMIN, ROLES.STAFF), deleteHearing);

export default router;
