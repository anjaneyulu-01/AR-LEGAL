import { Router } from 'express';
import {
  listTasks,
  createTask,
  updateTask,
  deleteTask,
} from '../controllers/task.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../utils/constants.js';

const router = Router();
router.use(protect);

router.get('/', authorize(ROLES.ADMIN, ROLES.STAFF), listTasks);
router.post('/', authorize(ROLES.ADMIN, ROLES.STAFF), createTask);
router.patch('/:id', authorize(ROLES.ADMIN, ROLES.STAFF), updateTask);
router.delete('/:id', authorize(ROLES.ADMIN), deleteTask);

export default router;
