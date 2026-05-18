import { Schema, model, Document, Types } from 'mongoose';

export type AssignmentScope          = 'TOPIC' | 'COURSE';
export type AssignmentPriority       = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type AssignmentSubmitMethod   = 'file' | 'url' | 'both';

export interface IAttachment {
  url:       string;
  name:      string;       // original filename
  mimeType:  string;       // e.g. 'image/png', 'application/pdf'
  sizeBytes: number;
}

export interface IAssignment extends Document {
  courseId:          Types.ObjectId;
  createdBy:         Types.ObjectId;
  title:             string;
  description?:      string;
  dueDate:           Date;
  maxScore?:         number;
  targetType:        'ALL' | 'INDIVIDUAL';
  assignedTo:        Types.ObjectId[];
  /** @deprecated use attachments[] instead — kept for backwards compat */
  attachmentUrl?:    string;
  attachments:       IAttachment[];      // NEW — multi-file references
  scope:             AssignmentScope;
  topicId?:          Types.ObjectId;
  moduleId?:         Types.ObjectId;
  overdueNotifiedAt?: Date;
  priority:          AssignmentPriority; // NEW
  allowedFileTypes?: string[];           // NEW — e.g. ['pdf','docx','zip']
  submissionNote?:   string;             // NEW — extra instruction for students
  submissionMethod:  AssignmentSubmitMethod; // NEW — 'file' | 'url' | 'both'
  referenceUrl?:     string;             // NEW — direct URL reference for students
}

const AttachmentSchema = new Schema<IAttachment>(
  {
    url:       { type: String, required: true },
    name:      { type: String, required: true },
    mimeType:  { type: String, required: true },
    sizeBytes: { type: Number, required: true },
  },
  { _id: false },
);

const AssignmentSchema = new Schema<IAssignment>(
  {
    courseId:         { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    createdBy:        { type: Schema.Types.ObjectId, ref: 'User',   required: true },
    title:            { type: String, required: true },
    description:      { type: String },
    dueDate:          { type: Date,   required: true, index: true },
    maxScore:         { type: Number },
    targetType:       { type: String, enum: ['ALL', 'INDIVIDUAL'], default: 'ALL' },
    assignedTo:       [{ type: Schema.Types.ObjectId, ref: 'User' }],
    attachmentUrl:    { type: String },
    attachments:      { type: [AttachmentSchema], default: [] },
    scope:            { type: String, enum: ['TOPIC', 'COURSE'], default: 'COURSE', index: true },
    topicId:          { type: Schema.Types.ObjectId },
    moduleId:         { type: Schema.Types.ObjectId },
    overdueNotifiedAt: { type: Date },
    priority:         { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'], default: 'MEDIUM' },
    allowedFileTypes: [{ type: String }],
    submissionNote:   { type: String },
    submissionMethod: { type: String, enum: ['file', 'url', 'both'], default: 'file' },
    referenceUrl:     { type: String },
  },
  { timestamps: true },
);

AssignmentSchema.index({ courseId: 1, dueDate: 1 });
AssignmentSchema.index({ courseId: 1, scope: 1 });
AssignmentSchema.index({ courseId: 1, topicId: 1 }, { unique: true, sparse: true });

export const Assignment = model<IAssignment>('Assignment', AssignmentSchema);