import { Router } from 'express';
import {
  listNotifications,
  unreadCount,
  readOne,
  readAll,
  removeNotification,
} from '../controllers/notification.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();
router.use(protect);

router.get('/', listNotifications);
router.get('/unread-count', unreadCount);
router.patch('/read-all', readAll);
router.patch('/:id/read', readOne);
router.delete('/:id', removeNotification);

export default router;
