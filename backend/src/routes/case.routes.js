import { Router } from 'express';
import {
  listCases,
  getCase,
  createCase,
  updateCase,
  deleteCase,
  addNote,
  addTimelineEntry,
  trackCase,
} from '../controllers/case.controller.js';
import { assignCase, getAssignments } from '../controllers/assignment.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../utils/constants.js';

const router = Router();

// Public case tracking (no auth)
router.post('/track', trackCase);

router.use(protect);

router.get('/', listCases);
router.get('/:id', getCase);

router.post('/', authorize(ROLES.ADMIN, ROLES.STAFF), createCase);
router.patch('/:id', authorize(ROLES.ADMIN, ROLES.STAFF), updateCase);
router.delete('/:id', authorize(ROLES.ADMIN), deleteCase);

router.post('/:id/notes', authorize(ROLES.ADMIN, ROLES.STAFF), addNote);
router.post('/:id/timeline', authorize(ROLES.ADMIN, ROLES.STAFF), addTimelineEntry);

// Assignment
router.post('/:id/assign', authorize(ROLES.ADMIN), assignCase);
router.get('/:id/assignments', authorize(ROLES.ADMIN, ROLES.STAFF), getAssignments);

export default router;
