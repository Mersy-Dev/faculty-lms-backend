import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { isAdmin } from '../../middleware/role.middleware';
import {
  getProgrammes,
  getProgrammeById,
  getProgrammeStudents,
  getProgrammeFaculty,
  createProgramme,
  updateProgramme,
  deactivateProgramme,
  activateProgramme,
  deleteProgramme,
  assignUserToProgramme,
  promoteStudent,
} from './programmes.controller';
import {
  uploadProgrammeCover,
  deleteProgrammeCover,
} from './programmes.upload.controller';
import { uploadCoverImage } from '../../middleware/upload.middleware';
import trackRouter from '../tracks/tracks.routes';

const router = Router();

router.use(authenticate);

// ── Mount tracks as a nested resource ───────────────────────────
router.use('/:programmeId/tracks', trackRouter);

// ── Programme CRUD ───────────────────────────────────────────────
router.get('/',       getProgrammes);
router.post('/',      isAdmin, createProgramme);
router.get('/:id',    getProgrammeById);
router.put('/:id',    isAdmin, updateProgramme);
router.delete('/:id', isAdmin, deleteProgramme);

// ── Activate / deactivate ────────────────────────────────────────
router.patch('/:id/deactivate', isAdmin, deactivateProgramme);
router.patch('/:id/activate',   isAdmin, activateProgramme);

// ── Cover image ──────────────────────────────────────────────────
// POST   /programmes/:id/cover   — upload/replace cover image
// DELETE /programmes/:id/cover   — remove cover image
router.post(
  '/:id/cover',
  isAdmin,
  uploadCoverImage,       // multer — must come AFTER setProgrammeUploadDir
  uploadProgrammeCover,
);
router.delete('/:id/cover', isAdmin, deleteProgrammeCover);

// ── Members ──────────────────────────────────────────────────────
router.get('/:id/students', getProgrammeStudents);
router.get('/:id/faculty',  getProgrammeFaculty);

// ── Assign user ──────────────────────────────────────────────────
router.post('/:id/assign/:userId', assignUserToProgramme);

// ── Promote student ──────────────────────────────────────────────
router.patch('/students/:userId/promote', isAdmin, promoteStudent);

export default router;