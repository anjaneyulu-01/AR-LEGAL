import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import clientRoutes from './client.routes.js';
import caseRoutes from './case.routes.js';
import hearingRoutes from './hearing.routes.js';
import taskRoutes from './task.routes.js';
import documentRoutes from './document.routes.js';
import imageRoutes from './image.routes.js';
import notificationRoutes from './notification.routes.js';
import inquiryRoutes from './inquiry.routes.js';
import dashboardRoutes from './dashboard.routes.js';

const router = Router();

router.get('/', (req, res) =>
  res.json({
    success: true,
    name: 'AR LEGAL API',
    version: 'v1',
    docs: '/api/v1 — see backend/docs/API.md',
  })
);

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/clients', clientRoutes);
router.use('/cases', caseRoutes);
router.use('/hearings', hearingRoutes);
router.use('/tasks', taskRoutes);
router.use('/documents', documentRoutes);
router.use('/images', imageRoutes);
router.use('/notifications', notificationRoutes);
router.use('/inquiries', inquiryRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
