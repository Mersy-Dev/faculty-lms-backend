import { Request, Response } from 'express';
import { NotificationService } from './notifications.service';
import { GetNotificationsQuerySchema, CreateNotificationSchema } from './notifications.schema';

const notificationService = new NotificationService();

// ─────────────────────────────────────────────
// GET /notifications  — own notifications
// ─────────────────────────────────────────────
export const getNotifications = async (req: Request, res: Response) => {
  try {
    const query  = GetNotificationsQuerySchema.parse(req.query as Record<string, string>);
    const result = await notificationService.getNotifications(query, req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /notifications/unread-count
// ─────────────────────────────────────────────
export const getUnreadCount = async (req: Request, res: Response) => {
  try {
    const result = await notificationService.getUnreadCount(req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// POST /notifications  — admin/internal
// ─────────────────────────────────────────────
export const createNotification = async (req: Request, res: Response) => {
  try {
    const dto    = CreateNotificationSchema.parse(req.body);
    const result = await notificationService.createNotification(dto);
    res.status(201).json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// PATCH /notifications/:id/read
// ─────────────────────────────────────────────
export const markAsRead = async (req: Request, res: Response) => {
  try {
    const result = await notificationService.markAsRead(req.params.id as string, req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// PATCH /notifications/read-all
// ─────────────────────────────────────────────
export const markAllAsRead = async (req: Request, res: Response) => {
  try {
    const result = await notificationService.markAllAsRead(req.user!.userId);
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// ─────────────────────────────────────────────
// DELETE /notifications/:id
// ─────────────────────────────────────────────
export const deleteNotification = async (req: Request, res: Response) => {
  try {
    const result = await notificationService.deleteNotification(
      req.params.id as string, req.user!.userId, req.user!.role,
    );
    res.json({ success: true, data: result });
  } catch (err: any) {
    const status = err.message.includes('not found') ? 404 : 400;
    res.status(status).json({ success: false, message: err.message });
  }
};