import { Schema, model, Document, Types } from 'mongoose';

export interface IClassSession extends Document {
  courseId:     Types.ObjectId;
  topicId?:     Types.ObjectId;
  title:        string;
  startTime:    Date;
  endTime:      Date;
  location?:    string;
  notes?:       string;
  status:       'SCHEDULED' | 'CANCELLED';
  reminderSent: boolean;
}

const ClassSessionSchema = new Schema<IClassSession>({
  courseId:     { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
  topicId:      { type: Schema.Types.ObjectId },
  title:        { type: String, required: true },
  startTime:    { type: Date, required: true, index: true },
  endTime:      { type: Date, required: true },
  location:     { type: String },
  notes:        { type: String },
  status:       { type: String, enum: ['SCHEDULED', 'CANCELLED'], default: 'SCHEDULED' },
  reminderSent: { type: Boolean, default: false },
}, { timestamps: true });

ClassSessionSchema.index({ courseId: 1, startTime: 1 });

export const ClassSession = model<IClassSession>('ClassSession', ClassSessionSchema);