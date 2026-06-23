import { Router } from 'express';
import { uploadImage, serveImage } from '../controllers/image.controller.js';
import { uploadImage as uploadImageMw } from '../middleware/upload.middleware.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../utils/constants.js';

const router = Router();

// Public — render images on the website (incl. unauthenticated Team page).
router.get('/:id', serveImage);

// Admin — upload a new image; returns { id, url }.
router.post('/', protect, authorize(ROLES.ADMIN), uploadImageMw.single('image'), uploadImage);

export default router;
