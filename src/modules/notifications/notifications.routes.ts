import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { isAdmin } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { CreateNotificationSchema } from './notifications.schema';
import {
  getNotifications,
  getUnreadCount,
  createNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from './notifications.controller';

const router = Router();

router.use(authenticate);

// IMPORTANT: static segments must come before /:id
router.get('/unread-count',    getUnreadCount);
router.patch('/read-all',      markAllAsRead);

router.get('/',                getNotifications);
router.post('/',               isAdmin, validate(CreateNotificationSchema), createNotification);
router.patch('/:id/read',      markAsRead);
router.delete('/:id',          deleteNotification);

export default router;  