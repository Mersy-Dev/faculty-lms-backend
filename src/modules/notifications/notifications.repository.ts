import { Types } from 'mongoose';
import { Notification, INotification } from '../../models/Notification.model';

export class NotificationRepository {

  async findManyForUser(opts: {
    userId: string;
    page:   number;
    limit:  number;
    unread?: boolean;
  }) {
    const filter: Record<string, any> = {
      userId: new Types.ObjectId(opts.userId),
    };
    if (opts.unread) filter.isRead = false;

    const skip  = (opts.page - 1) * opts.limit;
    const total = await Notification.countDocuments(filter);
    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(opts.limit)
      .lean();

    return {
      notifications,
      total,
      page:       opts.page,
      limit:      opts.limit,
      totalPages: Math.ceil(total / opts.limit),
    };
  }

  findById(id: string) {
    return Notification.findById(id).lean();
  }

  create(data: Partial<INotification>) {
    return Notification.create(data);
  }

  // Create many at once — used for broadcast (e.g. class reminder)
  createMany(data: Partial<INotification>[]) {
    return Notification.insertMany(data);
  }

  markAsRead(id: string, userId: string) {
    return Notification.findOneAndUpdate(
      { _id: id, userId: new Types.ObjectId(userId) },
      { isRead: true },
      { new: true },
    ).lean();
  }

  markAllAsRead(userId: string) {
    return Notification.updateMany(
      { userId: new Types.ObjectId(userId), isRead: false },
      { isRead: true },
    );
  }

  delete(id: string, userId: string) {
    return Notification.findOneAndDelete({
      _id: id,
      userId: new Types.ObjectId(userId),
    });
  }

  countUnread(userId: string) {
    return Notification.countDocuments({
      userId: new Types.ObjectId(userId),
      isRead: false,
    });
  }
}