import { NotificationRepository } from './notifications.repository';
import { CreateNotificationDto, GetNotificationsQueryDto } from './notifications.schema';
import { Types } from 'mongoose';

const notificationRepo = new NotificationRepository();

export class NotificationService {
  // ─────────────────────────────────────────────
// CREATE (shorthand) — used internally by other services
// ─────────────────────────────────────────────
async create(data: {
  userId:      Types.ObjectId | string;
  type:        'CLASS' | 'ASSIGNMENT' | 'GRADE' | 'EMAIL';
  title:       string;
  message:     string;
  referenceId?: Types.ObjectId | string;
}) {
  return notificationRepo.create(data as any);
}

// ─────────────────────────────────────────────
// CREATE BULK — broadcast to many users at once
// ─────────────────────────────────────────────
async createBulk(data: Array<{
  userId:      Types.ObjectId | string;
  type:        'CLASS' | 'ASSIGNMENT' | 'GRADE' | 'EMAIL';
  title:       string;
  message:     string;
  referenceId?: Types.ObjectId | string;
}>) {
  if (data.length === 0) return;
  return notificationRepo.createMany(data as any);
}

  // ─────────────────────────────────────────────
  // LIST — user sees their own notifications
  // ─────────────────────────────────────────────
  async getNotifications(query: GetNotificationsQueryDto, userId: string) {
    const unread = query.unread === 'true';
    return notificationRepo.findManyForUser({
      userId,
      page:   query.page,
      limit:  query.limit,
      unread,
    });
  }

  async sendToUser(userId: string, type: 'CLASS' | 'ASSIGNMENT' | 'GRADE' | 'EMAIL', title: string, message: string, referenceId?: string) {
    return notificationRepo.create({
      userId,
      type,
      title,
      message,
      referenceId,
    } as any);
  }

  // ─────────────────────────────────────────────
  // UNREAD COUNT — badge on UI
  // ─────────────────────────────────────────────
  async getUnreadCount(userId: string) {
    const count = await notificationRepo.countUnread(userId);
    return { unread: count };
  }

  // ─────────────────────────────────────────────
  // CREATE — internal/admin use; also called by jobs/services
  // ─────────────────────────────────────────────
  async createNotification(dto: CreateNotificationDto) {
    return notificationRepo.create({
      ...dto as any,
      referenceId: dto.referenceId ? dto.referenceId as any : undefined,
    });
  }

  // ─────────────────────────────────────────────
  // MARK ONE AS READ
  // ─────────────────────────────────────────────
  async markAsRead(id: string, userId: string) {
    const notification = await notificationRepo.markAsRead(id, userId);
    if (!notification) throw new Error('Notification not found');
    return notification;
  }

  // ─────────────────────────────────────────────
  // MARK ALL AS READ
  // ─────────────────────────────────────────────
  async markAllAsRead(userId: string) {
    await notificationRepo.markAllAsRead(userId);
    return { message: 'All notifications marked as read' };
  }

  // ─────────────────────────────────────────────
  // DELETE ONE
  // ─────────────────────────────────────────────
  async deleteNotification(id: string, userId: string, role: string) {
    const deleted = await notificationRepo.delete(id, userId);
    if (!deleted && role !== 'ADMIN') throw new Error('Notification not found');
    return { message: 'Notification deleted' };
  }
}