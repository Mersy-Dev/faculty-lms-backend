import { Schema, model, Document, Types } from 'mongoose';

/* ══════════════════════════════════════════════════════════════
   MODEL 1 — CareerPath
   Stores the AI-generated roadmap saved per user
══════════════════════════════════════════════════════════════ */

export interface IRoadmapPhase {
  phase:       number;
  title:       string;
  duration:    string;           // e.g. "3–4 weeks"
  skills:      string[];
  resources:   string[];         // course names / links / books
  milestone:   string;           // what the student can do/build after this phase
}

export interface ICareerPath extends Document {
  userId:          Types.ObjectId;
  targetRole:      string;
  experienceLevel: 'student' | 'junior' | 'mid';
  currentSkills:   string[];
  matchScore:      number;       // 0-100 how close they are today
  summary:         string;
  phases:          IRoadmapPhase[];
  estimatedTime:   string;       // e.g. "4–6 months"
  verdict:         string;       // motivational one-liner
  createdAt:       Date;
  updatedAt:       Date;
}

const RoadmapPhaseSchema = new Schema<IRoadmapPhase>(
  {
    phase:     { type: Number, required: true },
    title:     { type: String, required: true },
    duration:  { type: String, required: true },
    skills:    [{ type: String }],
    resources: [{ type: String }],
    milestone: { type: String, required: true },
  },
  { _id: false },
);

const CareerPathSchema = new Schema<ICareerPath>(
  {
    userId:          { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    targetRole:      { type: String, required: true },
    experienceLevel: { type: String, enum: ['student', 'junior', 'mid'], default: 'student' },
    currentSkills:   [{ type: String }],
    matchScore:      { type: Number, default: 0 },
    summary:         { type: String, default: '' },
    phases:          { type: [RoadmapPhaseSchema], default: [] },
    estimatedTime:   { type: String, default: '' },
    verdict:         { type: String, default: '' },
  },
  { timestamps: true },
);

CareerPathSchema.index({ userId: 1, updatedAt: -1 });

export const CareerPath = model<ICareerPath>('CareerPath', CareerPathSchema);

/* ══════════════════════════════════════════════════════════════
   MODEL 2 — InterviewSession
   Tracks a mock interview: questions → answers → AI feedback
══════════════════════════════════════════════════════════════ */

export interface IInterviewQuestion {
  index:           number;
  question:        string;
  type:            'technical' | 'behavioral' | 'situational';
  userAnswer?:     string;
  feedback?:       string;   // AI explanation
  improvedAnswer?: string;   // AI model answer
  score?:          number;   // 0-10
  answeredAt?:     Date;
}

export interface IInterviewSession extends Document {
  userId:        Types.ObjectId;
  targetRole:    string;
  difficulty:    'easy' | 'medium' | 'hard';
  focusArea:     'technical' | 'behavioral' | 'mixed';
  questions:     IInterviewQuestion[];
  overallScore?: number;    // average of answered scores
  status:        'in-progress' | 'completed';
  completedAt?:  Date;
  createdAt:     Date;
  updatedAt:     Date;
}

const InterviewQuestionSchema = new Schema<IInterviewQuestion>(
  {
    index:           { type: Number, required: true },
    question:        { type: String, required: true },
    type:            { type: String, enum: ['technical', 'behavioral', 'situational'], required: true },
    userAnswer:      { type: String },
    feedback:        { type: String },
    improvedAnswer:  { type: String },
    score:           { type: Number },
    answeredAt:      { type: Date },
  },
  { _id: false },
);

const InterviewSessionSchema = new Schema<IInterviewSession>(
  {
    userId:       { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    targetRole:   { type: String, required: true },
    difficulty:   { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    focusArea:    { type: String, enum: ['technical', 'behavioral', 'mixed'], default: 'mixed' },
    questions:    { type: [InterviewQuestionSchema], default: [] },
    overallScore: { type: Number },
    status:       { type: String, enum: ['in-progress', 'completed'], default: 'in-progress' },
    completedAt:  { type: Date },
  },
  { timestamps: true },
);

InterviewSessionSchema.index({ userId: 1, updatedAt: -1 });

export const InterviewSession = model<IInterviewSession>('InterviewSession', InterviewSessionSchema);

/* ══════════════════════════════════════════════════════════════
   MODEL 3 — JobListing
   Created by recruiters; browsed/applied-to by students
══════════════════════════════════════════════════════════════ */

export interface IJobListing extends Document {
  recruiterId:    Types.ObjectId;
  title:          string;
  company:        string;
  type:           'internship' | 'full-time' | 'part-time' | 'remote';
  role:           string;
  description:    string;
  requirements:   string[];
  skills:         string[];
  location?:      string;
  isRemote:       boolean;
  deadline?:      Date;
  salaryRange?:   string;
  status:         'active' | 'closed';
  applicantCount: number;
  createdAt:      Date;
  updatedAt:      Date;
}

const JobListingSchema = new Schema<IJobListing>(
  {
    recruiterId:    { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title:          { type: String, required: true },
    company:        { type: String, required: true },
    type:           { type: String, enum: ['internship', 'full-time', 'part-time', 'remote'], required: true },
    role:           { type: String, required: true },
    description:    { type: String, required: true },
    requirements:   [{ type: String }],
    skills:         [{ type: String }],
    location:       { type: String },
    isRemote:       { type: Boolean, default: false },
    deadline:       { type: Date },
    salaryRange:    { type: String },
    status:         { type: String, enum: ['active', 'closed'], default: 'active' },
    applicantCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

// Text search on title, company, role, description
JobListingSchema.index({ title: 'text', company: 'text', role: 'text', description: 'text' });
JobListingSchema.index({ status: 1, type: 1, isRemote: 1 });
JobListingSchema.index({ skills: 1 });

export const JobListing = model<IJobListing>('JobListing', JobListingSchema);

/* ══════════════════════════════════════════════════════════════
   MODEL 4 — JobApplication
   One document per (student × job) pair
══════════════════════════════════════════════════════════════ */

export interface IJobApplication extends Document {
  jobId:       Types.ObjectId;
  studentId:   Types.ObjectId;
  coverLetter: string;
  resumeText?: string;
  status:      'pending' | 'shortlisted' | 'rejected' | 'hired';
  note?:       string;   // recruiter's private note
  appliedAt:   Date;
  updatedAt:   Date;
}

const JobApplicationSchema = new Schema<IJobApplication>(
  {
    jobId:       { type: Schema.Types.ObjectId, ref: 'JobListing', required: true },
    studentId:   { type: Schema.Types.ObjectId, ref: 'User',       required: true },
    coverLetter: { type: String, required: true },
    resumeText:  { type: String },
    status:      { type: String, enum: ['pending', 'shortlisted', 'rejected', 'hired'], default: 'pending' },
    note:        { type: String },
    appliedAt:   { type: Date, default: Date.now },
  },
  { timestamps: true },
);

// Prevent duplicate applications
JobApplicationSchema.index({ jobId: 1, studentId: 1 }, { unique: true });
JobApplicationSchema.index({ studentId: 1, appliedAt: -1 });
JobApplicationSchema.index({ jobId: 1, status: 1 });

export const JobApplication = model<IJobApplication>('JobApplication', JobApplicationSchema);