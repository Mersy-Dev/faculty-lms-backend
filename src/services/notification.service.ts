import { Notification } from '../models/Notification.model';
import { Types } from 'mongoose';

export class NotificationService {

  create(data: {
    userId:       Types.ObjectId | string;
    type:         'CLASS' | 'ASSIGNMENT' | 'GRADE' | 'EMAIL';
    title:        string;
    message:      string;
    referenceId?: Types.ObjectId | string;
  }) {
    return Notification.create(data);
  }

  createBulk(notifications: any[]) {
    return Notification.insertMany(notifications);
  }

  getForUser(userId: string, page = 1, limit = 20) {
    return Notification.find({ userId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
  }

  markRead(id: string) {
    return Notification.findByIdAndUpdate(id, { isRead: true });
  }

  markAllRead(userId: string) {
    return Notification.updateMany({ userId, isRead: false }, { isRead: true });
  }
}