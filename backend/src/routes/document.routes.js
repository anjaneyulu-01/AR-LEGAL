import { Router } from 'express';
import {
  listDocuments,
  uploadDocument,
  downloadDocument,
  updateDocument,
  deleteDocument,
} from '../controllers/document.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { upload } from '../middleware/upload.middleware.js';
import { ROLES } from '../utils/constants.js';

const router = Router();
router.use(protect);

router.get('/', listDocuments);
router.get('/:id/download', downloadDocument);
router.post('/', authorize(ROLES.ADMIN, ROLES.STAFF), upload.single('file'), uploadDocument);
router.patch('/:id', authorize(ROLES.ADMIN, ROLES.STAFF), updateDocument);
router.delete('/:id', authorize(ROLES.ADMIN, ROLES.STAFF), deleteDocument);

export default router;
