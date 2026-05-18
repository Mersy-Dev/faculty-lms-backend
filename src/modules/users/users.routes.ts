import { Router } from 'express';
import { authenticate }        from '../../middleware/auth.middleware';
import { isFaculty, isAdmin }  from '../../middleware/role.middleware';
import { validate }            from '../../middleware/validate.middleware';
import { upload }              from '../../middleware/upload.middleware';
import {
  UpdateProfileSchema,
  UpdateUserByAdminSchema,
} from './users.schema';
import {
  getMyProfile,
  updateMyProfile,
  uploadAvatar,
  changePassword,
  updateNotifications,
  getSecurityInfo,
  revokeSession,
  deleteMyAccount,
  getUsers,
  getStudents,
  getFaculty,
  getUserStats,
  getUserById,
  updateUserByAdmin,
  deactivateUser,
  reactivateUser,
  deleteUser,
  getMyStudents,
} from './users.controller';

const router = Router();

// All user routes require authentication
router.use(authenticate);

// ── Own profile ────────────────────────────────────────────
router.get   ('/me',                getMyProfile);
router.put   ('/me',                validate(UpdateProfileSchema), updateMyProfile);
router.post  ('/me/avatar',         upload.single('avatar'),       uploadAvatar);

// ── New: password / notifications / security / delete self ─
router.patch ('/me/password',       changePassword);
router.patch ('/me/notifications',  updateNotifications);
router.get   ('/me/security',       getSecurityInfo);
router.delete('/me/sessions/:sessionId', revokeSession);
router.delete('/me',                deleteMyAccount);

// ── Listing routes ─────────────────────────────────────────
router.get(
  '/my-students',
  isFaculty,
  (_req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); },
  getMyStudents,
);
router.get('/students', isFaculty, getStudents);
router.get('/faculty',  isAdmin,   getFaculty);
router.get('/stats',    isAdmin,   getUserStats);
router.get('/',         isAdmin,   getUsers);

// ── Single-user routes ─────────────────────────────────────
router.get   ('/:id',             isFaculty, getUserById);
router.patch ('/:id',             isAdmin,   validate(UpdateUserByAdminSchema), updateUserByAdmin);
router.patch ('/:id/deactivate',  isAdmin,   deactivateUser);
router.patch ('/:id/reactivate',  isAdmin,   reactivateUser);
router.delete('/:id',             isAdmin,   deleteUser);

export default router;