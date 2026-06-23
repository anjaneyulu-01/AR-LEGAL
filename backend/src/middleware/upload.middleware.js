import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { nanoid } from 'nanoid';
import config from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const uploadDir = path.resolve(config.upload.dir);
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9]/g, '-')
      .slice(0, 40);
    cb(null, `${Date.now()}-${nanoid(8)}-${base}${ext}`);
  },
});

const ALLOWED = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
  'image/webp',
];

const fileFilter = (req, file, cb) => {
  if (ALLOWED.includes(file.mimetype)) return cb(null, true);
  cb(ApiError.badRequest(`Unsupported file type: ${file.mimetype}`));
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: config.upload.maxFileSizeMb * 1024 * 1024 },
});

/* ---------------------------------------------------------------------------
 * Image uploads (team photos, small site images).
 * Held in memory so the controller can persist the bytes to MongoDB Atlas —
 * nothing touches the (ephemeral on Render) local disk.
 * ------------------------------------------------------------------------- */
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const imageFilter = (req, file, cb) => {
  if (IMAGE_TYPES.includes(file.mimetype)) return cb(null, true);
  cb(ApiError.badRequest(`Unsupported image type: ${file.mimetype}. Use JPG, PNG or WebP.`));
};

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  fileFilter: imageFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB — plenty for avatars
});
