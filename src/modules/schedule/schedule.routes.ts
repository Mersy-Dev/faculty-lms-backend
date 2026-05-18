import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { isFaculty } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { CreateSessionSchema, UpdateSessionSchema } from './schedule.schema';
import {
  getSessions,
  getUpcomingSessions,
  getSessionById,
  createSession,
  updateSession,
  cancelSession,
  deleteSession,
  sendReminder,
} from './schedule.controller';

const router = Router();

router.use(authenticate);

// ── Read — all authenticated roles ──────────────────────
// IMPORTANT: /upcoming must be before /:id to avoid collision
router.get('/upcoming', getUpcomingSessions);
router.get('/',         getSessions);
router.get('/:id',      getSessionById);

// ── Write — faculty only ─────────────────────────────────
router.post('/',              isFaculty, validate(CreateSessionSchema), createSession);
router.put('/:id',            isFaculty, validate(UpdateSessionSchema), updateSession);
router.patch('/:id/cancel',   isFaculty, cancelSession);
router.delete('/:id',         isFaculty, deleteSession);

// ── Notifications ────────────────────────────────────────
router.post('/:id/notify',    isFaculty, sendReminder);

export default router;