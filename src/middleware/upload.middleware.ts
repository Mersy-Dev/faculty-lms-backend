import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';

const MAX_FILE_SIZE = Number(process.env.MAX_FILE_SIZE ?? 10_485_760); // 10 MB

// ── File-type guard ───────────────────────────────────────────────
const imageFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback,
) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, PNG, WEBP, and GIF images are allowed'));
  }
};

// ── Memory storage (buffer sent straight to Cloudinary) ──────────
const memoryStorage = multer.memoryStorage();

// Cover-image upload  — single field named "coverImage"
export const uploadCoverImage = multer({
  storage:    memoryStorage,
  fileFilter: imageFilter,
  limits:     { fileSize: MAX_FILE_SIZE },
}).single('coverImage');

// General-purpose instance (e.g. avatar uploads in users.routes.ts)
export const upload = multer({
  storage:    memoryStorage,
  fileFilter: imageFilter,
  limits:     { fileSize: MAX_FILE_SIZE },
});