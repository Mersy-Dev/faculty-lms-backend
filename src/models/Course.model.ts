import { Schema, model, Document, Types } from 'mongoose';

// ─────────────────────────────────────────────────────────────────
// SUB-DOCUMENT INTERFACES
// ─────────────────────────────────────────────────────────────────

export interface ITopic {
  _id:          Types.ObjectId;
  title:        string;           // e.g. "Variables", "Async/Await"
  description?: string;
  orderIndex:   number;
  resourceUrls: string[];         // optional reading / video links
}

export interface IModule {
  _id:          Types.ObjectId;
  title:        string;           // e.g. "Module 1: Basics"
  description?: string;
  orderIndex:   number;
  weekNumber?:  number;           // which week this module is taught
  topics:       ITopic[];
}

export type SessionMode = 'IN_PERSON' | 'ONLINE' | 'HYBRID';
export type SessionStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';

export interface ISession {
  _id:          Types.ObjectId;
  title:        string;           // e.g. "Week 3 Live Class"
  description?: string;
  scheduledAt:  Date;             // start date/time
  durationMins: number;           // length in minutes (default 60)
  mode:         SessionMode;
  meetingLink?: string;           // Zoom / Meet URL for online sessions
  location?:    string;           // room/venue for in-person
  status:       SessionStatus;
  recordingUrl?: string;          // added after session completes
  facultyId:    Types.ObjectId;   // facilitator (may differ from course owner)
}

export interface IAssessment {
  _id:          Types.ObjectId;
  title:        string;           // e.g. "Midterm Quiz"
  type:         'QUIZ' | 'ASSIGNMENT' | 'PROJECT' | 'EXAM';
  description?: string;
  dueAt?:       Date;
  totalMarks:   number;           // default 100
  weightPercent: number;          // contribution to final grade
  moduleId?:    Types.ObjectId;   // optional — links to a specific module
}

// ─────────────────────────────────────────────────────────────────
// MAIN COURSE INTERFACE
// ─────────────────────────────────────────────────────────────────

export interface ICourse extends Document {
  // ── Ownership / placement ─────────────────────────────────────
  programmeId:      Types.ObjectId;   // parent programme (e.g. Software Engineering)
  trackId:          Types.ObjectId;   // parent track    (e.g. Frontend)

  // ── Identity ──────────────────────────────────────────────────
  code:             string;           // unique course code e.g. "JS101"
  title:            string;           // e.g. "JavaScript"
  description?:     string;
  coverImageUrl?:   string;

  // ── Scheduling ────────────────────────────────────────────────
  semester:         string;           // e.g. "2025-Spring"
  startDate?:       Date;
  endDate?:         Date;
  maxEnrollment?:   number;           // enrollment cap (null = unlimited)

  // ── People ────────────────────────────────────────────────────
  facultyId:        Types.ObjectId;   // primary instructor
  coFacultyIds:     Types.ObjectId[]; // co-instructors / TAs
  enrolledStudents: Types.ObjectId[];

  // ── Curriculum ────────────────────────────────────────────────
  modules:          IModule[];
  sessions:         ISession[];
  assessments:      IAssessment[];

  // ── Metadata ──────────────────────────────────────────────────
  tags:             string[];         // e.g. ["beginner", "web", "javascript"]
  isArchived:       boolean;
  createdAt:        Date;
  updatedAt:        Date;
}

// ─────────────────────────────────────────────────────────────────
// SUB-DOCUMENT SCHEMAS
// ─────────────────────────────────────────────────────────────────

const TopicSchema = new Schema<ITopic>(
  {
    title:        { type: String, required: true, trim: true },
    description:  { type: String },
    orderIndex:   { type: Number, required: true, default: 0 },
    resourceUrls: [{ type: String }],
  },
  { _id: true },
);

const ModuleSchema = new Schema<IModule>(
  {
    title:       { type: String, required: true, trim: true },
    description: { type: String },
    orderIndex:  { type: Number, required: true, default: 0 },
    weekNumber:  { type: Number },
    topics:      [TopicSchema],
  },
  { _id: true },
);

const SessionSchema = new Schema<ISession>(
  {
    title:        { type: String, required: true, trim: true },
    description:  { type: String },
    scheduledAt:  { type: Date, required: true },
    durationMins: { type: Number, default: 60 },
    mode:         { type: String, enum: ['IN_PERSON', 'ONLINE', 'HYBRID'], required: true },
    meetingLink:  { type: String },
    location:     { type: String },
    status:       { type: String, enum: ['SCHEDULED', 'COMPLETED', 'CANCELLED'], default: 'SCHEDULED' },
    recordingUrl: { type: String },
    facultyId:    { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { _id: true },
);

const AssessmentSchema = new Schema<IAssessment>(
  {
    title:         { type: String, required: true, trim: true },
    type:          { type: String, enum: ['QUIZ', 'ASSIGNMENT', 'PROJECT', 'EXAM'], required: true },
    description:   { type: String },
    dueAt:         { type: Date },
    totalMarks:    { type: Number, default: 100 },
    weightPercent: { type: Number, required: true },
    moduleId:      { type: Schema.Types.ObjectId },
  },
  { _id: true },
);

// ─────────────────────────────────────────────────────────────────
// COURSE SCHEMA
// ─────────────────────────────────────────────────────────────────

const CourseSchema = new Schema<ICourse>(
  {
    programmeId:      { type: Schema.Types.ObjectId, ref: 'Programme', required: true, index: true },
    trackId:          { type: Schema.Types.ObjectId, ref: 'Track',     required: true, index: true },
    code:             { type: String, required: true, unique: true, trim: true, uppercase: true },
    title:            { type: String, required: true, trim: true },
    description:      { type: String },
    coverImageUrl:    { type: String },
    semester:         { type: String, required: true },
    startDate:        { type: Date },
    endDate:          { type: Date },
    maxEnrollment:    { type: Number },
    facultyId:        { type: Schema.Types.ObjectId, ref: 'User', required: true },
    coFacultyIds:     [{ type: Schema.Types.ObjectId, ref: 'User' }],
    enrolledStudents: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    modules:          [ModuleSchema],
    sessions:         [SessionSchema],
    assessments:      [AssessmentSchema],
    tags:             [{ type: String, trim: true, lowercase: true }],
    isArchived:       { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Compound indexes for common query patterns
CourseSchema.index({ programmeId: 1, trackId: 1 });
CourseSchema.index({ facultyId: 1 });
CourseSchema.index({ semester: 1, isArchived: 1 });
CourseSchema.index({ 'sessions.scheduledAt': 1 });

export const Course = model<ICourse>('Course', CourseSchema);