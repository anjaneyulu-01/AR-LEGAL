import { Router } from 'express';
import {
  listClients,
  getClient,
  createClient,
  updateClient,
  deleteClient,
  grantPortalAccess,
} from '../controllers/client.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../utils/constants.js';

const router = Router();

router.use(protect);

router.get('/', authorize(ROLES.ADMIN, ROLES.STAFF), listClients);
router.get('/:id', authorize(ROLES.ADMIN, ROLES.STAFF), getClient);
router.post('/', authorize(ROLES.ADMIN, ROLES.STAFF), createClient);
router.patch('/:id', authorize(ROLES.ADMIN, ROLES.STAFF), updateClient);
router.delete('/:id', authorize(ROLES.ADMIN), deleteClient);
router.post('/:id/portal-access', authorize(ROLES.ADMIN, ROLES.STAFF), grantPortalAccess);

export default router;
