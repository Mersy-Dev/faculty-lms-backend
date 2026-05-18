import { Schema, model, Document, Types } from 'mongoose';

export interface INotification extends Document {
  userId:       Types.ObjectId;
  type:         'CLASS' | 'ASSIGNMENT' | 'GRADE' | 'EMAIL';
  title:        string;
  message:      string;
  referenceId?: Types.ObjectId;
  isRead:       boolean;
  createdAt:    Date;
}

const NotificationSchema = new Schema<INotification>({
  userId:      { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type:        { type: String, enum: ['CLASS','ASSIGNMENT','GRADE','EMAIL'], required: true },
  title:       { type: String, required: true },
  message:     { type: String, required: true },
  referenceId: { type: Schema.Types.ObjectId },
  isRead:      { type: Boolean, default: false },
}, { timestamps: true });

NotificationSchema.index({ userId: 1, createdAt: -1 });

export const Notification = model<INotification>('Notification', NotificationSchema);