import Image from '../models/Image.model.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { created } from '../utils/ApiResponse.js';

/**
 * POST /images  (ADMIN) — multipart, field name `image`.
 * Stores the bytes in MongoDB Atlas and returns an absolute URL the client can
 * save (e.g. into a user's `photo`) and render directly via <img src>.
 */
export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('An image file is required');

  const img = await Image.create({
    data: req.file.buffer,
    contentType: req.file.mimetype,
    size: req.file.size,
    originalName: req.file.originalname,
    uploadedBy: req.user._id,
  });

  // Built from the incoming request so it is correct on any host. `trust proxy`
  // is enabled in app.js, so req.protocol honours X-Forwarded-Proto on Render.
  const url = `${req.protocol}://${req.get('host')}/api/v1/images/${img._id}`;
  return created(res, { id: img._id, url }, 'Image uploaded');
});

/**
 * GET /images/:id  (PUBLIC) — serve the raw image bytes.
 * Public so the website Team page (which is unauthenticated) can display photos.
 */
export const serveImage = asyncHandler(async (req, res) => {
  const img = await Image.findById(req.params.id);
  if (!img || !img.data) throw ApiError.notFound('Image not found');

  res.set('Content-Type', img.contentType);
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  return res.send(img.data);
});
