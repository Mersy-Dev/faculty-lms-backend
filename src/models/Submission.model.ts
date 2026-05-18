import { Schema, model, Document, Types } from 'mongoose';

export interface ISubmission extends Document {
  assignmentId: Types.ObjectId;
  studentId:    Types.ObjectId;
  contentType:  'FILE' | 'URL' | 'TEXT';
  fileUrl?:     string;
  urlLink?:     string;
  textContent?: string;
  score?:       number;
  feedback?:    string;
  status:       'PENDING' | 'GRADED' | 'LATE';
  submittedAt:  Date;
}

const SubmissionSchema = new Schema<ISubmission>({
  assignmentId: { type: Schema.Types.ObjectId, ref: 'Assignment', required: true },
  studentId:    { type: Schema.Types.ObjectId, ref: 'User',       required: true },
  contentType:  { type: String, enum: ['FILE', 'URL', 'TEXT'], required: true },
  fileUrl:      { type: String },
  urlLink:      { type: String },
  textContent:  { type: String },
  score:        { type: Number },
  feedback:     { type: String },
  status:       { type: String, enum: ['PENDING','GRADED','LATE'], default: 'PENDING' },
  submittedAt:  { type: Date, default: Date.now },
});

// Prevent duplicate submissions
SubmissionSchema.index({ assignmentId: 1, studentId: 1 }, { unique: true });

export const Submission = model<ISubmission>('Submission', SubmissionSchema);
