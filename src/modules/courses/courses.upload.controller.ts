import { Request, Response } from 'express';
import { Course } from '../../models/Course.model';
import { StorageService } from '../../services/storage.service';

const storageSvc = new StorageService();

const FOLDER = 'covers/courses';

// ── POST /courses/:id/cover ───────────────────────────────────────
export const uploadCourseCover = async (
  req: Request,
  res: Response,
): Promise<void> => {
  if (!req.file) {
    res.status(400).json({ success: false, message: 'No image file provided' });
    return;
  }

  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      res.status(404).json({ success: false, message: 'Course not found' });
      return;
    }

    // Delete old Cloudinary asset before uploading the new one
    if (course.coverImageUrl) {
      await storageSvc.deleteFile(course.coverImageUrl);
    }

    const { publicUrl } = await storageSvc.uploadBuffer(req.file.buffer, FOLDER);

    course.coverImageUrl = publicUrl;
    await course.save();

    res.json({ success: true, data: { coverImageUrl: publicUrl } });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── DELETE /courses/:id/cover ─────────────────────────────────────
export const deleteCourseCover = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      res.status(404).json({ success: false, message: 'Course not found' });
      return;
    }

    if (course.coverImageUrl) {
      await storageSvc.deleteFile(course.coverImageUrl);
      course.coverImageUrl = undefined;
      await course.save();
    }

    res.json({ success: true, message: 'Cover image removed' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── Route wiring (courses.routes.ts) ─────────────────────────────
//
//  import { uploadCourseCover, deleteCourseCover } from './courses.upload.controller';
//  import { uploadCoverImage } from '../../middleware/upload.middleware';
//
//  router.post(
//    '/:id/cover',
//    authenticate,
//    requireRoles('ADMIN', 'FACULTY'),
//    uploadCoverImage,       // multer — buffers file into req.file.buffer
//    uploadCourseCover,
//  );
//
//  router.delete(
//    '/:id/cover',
//    authenticate,
//    requireRoles('ADMIN', 'FACULTY'),
//    deleteCourseCover,
//  );