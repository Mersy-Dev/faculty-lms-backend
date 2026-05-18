import { Request, Response } from 'express';
import { Programme } from '../../models/Programme.model';
import { StorageService } from '../../services/storage.service';

const storageSvc = new StorageService();

const FOLDER = 'covers/programmes';

// ── POST /programmes/:id/cover ────────────────────────────────────
export const uploadProgrammeCover = async (
  req: Request,
  res: Response,
): Promise<void> => {
  if (!req.file) {
    res.status(400).json({ success: false, message: 'No image file provided' });
    return;
  }

  try {
    const programme = await Programme.findById(req.params.id);
    if (!programme) {
      res.status(404).json({ success: false, message: 'Programme not found' });
      return;
    }
    
    // Delete old Cloudinary asset before uploading the new one
    if (programme.coverImageUrl) {
      await storageSvc.deleteFile(programme.coverImageUrl);
    }

    const { publicUrl } = await storageSvc.uploadBuffer(req.file.buffer, FOLDER);

    programme.coverImageUrl = publicUrl;
    await programme.save();

    res.json({ success: true, data: { coverImageUrl: publicUrl } });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── DELETE /programmes/:id/cover ──────────────────────────────────
export const deleteProgrammeCover = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const programme = await Programme.findById(req.params.id);
    if (!programme) {
      res.status(404).json({ success: false, message: 'Programme not found' });
      return;
    }

    if (programme.coverImageUrl) {
      await storageSvc.deleteFile(programme.coverImageUrl);
      programme.coverImageUrl = undefined;
      await programme.save();
    }

    res.json({ success: true, message: 'Cover image removed' });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── Route wiring (programmes.routes.ts) ──────────────────────────
//
//  import { uploadProgrammeCover, deleteProgrammeCover } from './programmes.upload.controller';
//  import { uploadCoverImage } from '../../middleware/upload.middleware';
//
//  router.post(
//    '/:id/cover',
//    authenticate,
//    requireRoles('ADMIN'),
//    uploadCoverImage,
//    uploadProgrammeCover,
//  );
//
//  router.delete(
//    '/:id/cover',
//    authenticate,
//    requireRoles('ADMIN'),
//    deleteProgrammeCover,
//  );