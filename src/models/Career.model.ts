import { Schema, model, Document, Types } from 'mongoose';

/* ══════════════════════════════════════════════════════════════
   MODEL 1 — CareerPath  (AI roadmap, unchanged from before)
══════════════════════════════════════════════════════════════ */
export interface IRoadmapPhase {
  phase:     number;
  title:     string;
  duration:  string;
  skills:    string[];
  resources: string[];
  milestone: string;
}

export interface ICareerPath extends Document {
  userId:          Types.ObjectId;
  targetRole:      string;
  experienceLevel: 'student' | 'junior' | 'mid';
  currentSkills:   string[];
  matchScore:      number;
  summary:         string;
  phases:          IRoadmapPhase[];
  estimatedTime:   string;
  verdict:         string;
  createdAt:       Date;
  updatedAt:       Date;
}

const RoadmapPhaseSchema = new Schema<IRoadmapPhase>(
  {
    phase:     { type: Number, required: true },
    title:     { type: String, required: true },
    duration:  { type: String, required: true },
    skills:    [String],
    resources: [String],
    milestone: { type: String, required: true },
  },
  { _id: false },
);

const CareerPathSchema = new Schema<ICareerPath>(
  {
    userId:          { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    targetRole:      { type: String, required: true },
    experienceLevel: { type: String, enum: ['student', 'junior', 'mid'], default: 'student' },
    currentSkills:   [String],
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
   MODEL 2 — SavedJob
   Students bookmark external jobs discovered via the job API.
   No internal posting — everything links back to the source.
══════════════════════════════════════════════════════════════ */
export interface ISavedJob extends Document {
  userId:     Types.ObjectId;
  externalId: string;       // job_id from JSearch / other API
  title:      string;
  company:    string;
  location?:  string;
  type?:      string;       // FULLTIME, INTERN, etc.
  isRemote:   boolean;
  applyUrl:   string;       // link to original posting
  salary?:    string;
  logoUrl?:   string;
  postedAt?:  string;
  savedAt:    Date;
}

const SavedJobSchema = new Schema<ISavedJob>(
  {
    userId:     { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    externalId: { type: String, required: true },
    title:      { type: String, required: true },
    company:    { type: String, required: true },
    location:   { type: String },
    type:       { type: String },
    isRemote:   { type: Boolean, default: false },
    applyUrl:   { type: String, required: true },
    salary:     { type: String },
    logoUrl:    { type: String },
    postedAt:   { type: String },
    savedAt:    { type: Date, default: Date.now },
  },
  { timestamps: false },
);

// One bookmark per user per job
SavedJobSchema.index({ userId: 1, externalId: 1 }, { unique: true });
SavedJobSchema.index({ userId: 1, savedAt: -1 });
export const SavedJob = model<ISavedJob>('SavedJob', SavedJobSchema);

/* ══════════════════════════════════════════════════════════════
   MODEL 3 — InterviewQuestion
   Seeded once (see seed/interviewQuestions.ts).
   Faculty can also add questions via the API.
   No AI — static, curated, always free to query.
══════════════════════════════════════════════════════════════ */
export interface IInterviewQuestion extends Document {
  role:        string;    // "Frontend Developer", "Cybersecurity Analyst" …
  category:    'technical' | 'behavioral' | 'system-design';
  difficulty:  'easy' | 'medium' | 'hard';
  question:    string;
  hints:       string[];
  modelAnswer: string;
  tags:        string[];  // ["React", "CSS"] or ["STAR method"] etc.
  addedBy?:    Types.ObjectId;  // null = seeded, ObjectId = faculty
  createdAt:   Date;
}

const InterviewQuestionSchema = new Schema<IInterviewQuestion>(
  {
    role:        { type: String, required: true, index: true },
    category:    { type: String, enum: ['technical', 'behavioral', 'system-design'], required: true },
    difficulty:  { type: String, enum: ['easy', 'medium', 'hard'], required: true },
    question:    { type: String, required: true },
    hints:       [String],
    modelAnswer: { type: String, required: true },
    tags:        [String],
    addedBy:     { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

InterviewQuestionSchema.index({ role: 1, category: 1, difficulty: 1 });
InterviewQuestionSchema.index({ question: 'text', tags: 'text' });
export const InterviewQuestion = model<IInterviewQuestion>('InterviewQuestion', InterviewQuestionSchema);

/* ══════════════════════════════════════════════════════════════
   MODEL 4 — InterviewProgress
   Tracks which questions a student has reviewed or starred.
   One document per (userId × questionId) pair.
══════════════════════════════════════════════════════════════ */
export interface IInterviewProgress extends Document {
  userId:     Types.ObjectId;
  questionId: Types.ObjectId;
  status:     'reviewed' | 'starred';
  savedAt:    Date;
}

const InterviewProgressSchema = new Schema<IInterviewProgress>(
  {
    userId:     { type: Schema.Types.ObjectId, ref: 'User',              required: true },
    questionId: { type: Schema.Types.ObjectId, ref: 'InterviewQuestion', required: true },
    status:     { type: String, enum: ['reviewed', 'starred'], required: true },
    savedAt:    { type: Date, default: Date.now },
  },
  { timestamps: false },
);

InterviewProgressSchema.index({ userId: 1, questionId: 1 }, { unique: true });
InterviewProgressSchema.index({ userId: 1, savedAt: -1 });
export const InterviewProgress = model<IInterviewProgress>('InterviewProgress', InterviewProgressSchema);