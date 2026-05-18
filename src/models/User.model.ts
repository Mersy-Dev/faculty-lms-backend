import { Schema, model, Document, Types } from 'mongoose';

export type UserRole = 'FACULTY' | 'STUDENT' | 'ADMIN';

/* ── Sub-schemas ─────────────────────────────────────────── */
const NotificationPreferencesSchema = new Schema(
  {
    emailUpdates:   { type: Boolean, default: true  },
    emailSecurity:  { type: Boolean, default: true  },
    emailActivity:  { type: Boolean, default: false },
    emailMarketing: { type: Boolean, default: false },
  },
  { _id: false },
);

const SessionSchema = new Schema(
  {
    userAgent:  { type: String },
    ip:         { type: String },
    createdAt:  { type: Date, default: Date.now },
    lastSeenAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

const LoginHistorySchema = new Schema(
  {
    ip:        { type: String },
    userAgent: { type: String },
    status:    { type: String, enum: ['success', 'failed'], default: 'success' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false },
);

/* ── Interface ───────────────────────────────────────────── */
export interface IUser extends Document {
  _id:             Types.ObjectId;
  email:           string;
  passwordHash:    string;
  firstName:       string;
  lastName:        string;
  role:            UserRole;
  avatarUrl?:      string;
  isActive:        boolean;
  isEmailVerified: boolean;
  programmeId?:    Types.ObjectId;
  trackId?:        Types.ObjectId;
  level?:          number;

  // ── New profile fields ────────────────────────────────
  bio?:     string;
  website?: string;
  twitter?: string;
  github?:  string;

  // ── Notification preferences ──────────────────────────
  notificationPreferences: {
    emailUpdates:   boolean;
    emailSecurity:  boolean;
    emailActivity:  boolean;
    emailMarketing: boolean;
  };

  // ── Security ──────────────────────────────────────────
  twoFactorEnabled: boolean;
  sessions: Array<{
    _id:        Types.ObjectId;
    userAgent?: string;
    ip?:        string;
    createdAt:  Date;
    lastSeenAt: Date;
  }>;
  loginHistory: Array<{
    ip?:        string;
    userAgent?: string;
    status:     'success' | 'failed';
    timestamp:  Date;
  }>;

  createdAt: Date;
  updatedAt: Date;
}

/* ── Schema ──────────────────────────────────────────────── */
const UserSchema = new Schema<IUser>(
  {
    // ── Core — unchanged ──────────────────────────────────
    email:           { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash:    { type: String, required: true, select: false },
    firstName:       { type: String, required: true, trim: true },
    lastName:        { type: String, required: true, trim: true },
    role:            { type: String, enum: ['FACULTY', 'STUDENT', 'ADMIN'], required: true },
    avatarUrl:       { type: String },
    isActive:        { type: Boolean, default: true },
    isEmailVerified: { type: Boolean, default: false },
    programmeId:     { type: Schema.Types.ObjectId, ref: 'Programme' },
    trackId:         { type: Schema.Types.ObjectId, ref: 'Track' },
    level:           { type: Number, min: 1, max: 8 },

    // ── New: extended profile fields ──────────────────────
    bio:     { type: String, maxlength: 160, default: '' },
    website: { type: String, default: '' },
    twitter: { type: String, default: '' },
    github:  { type: String, default: '' },

    // ── New: notification preferences ─────────────────────
    notificationPreferences: {
      type:    NotificationPreferencesSchema,
      default: () => ({}),
    },

    // ── New: security ──────────────────────────────────────
    twoFactorEnabled: { type: Boolean, default: false },
    sessions:         { type: [SessionSchema],      default: [] },
    loginHistory:     {
      type:    [LoginHistorySchema],
      default: [],
      select:  false,          // never sent unless explicitly requested
    },
  },
  { timestamps: true },
);

UserSchema.index({ programmeId: 1, trackId: 1, level: 1 });

export const User = model<IUser>('User', UserSchema);