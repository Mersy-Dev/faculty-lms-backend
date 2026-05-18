import { Schema, model, Document } from "mongoose";

export interface IProgramme extends Document {
  name: string;
  code: string;
  description?: string;
  totalLevels: number;
  coverImageUrl?: string; // ← NEW
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProgrammeSchema = new Schema<IProgramme>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    description: { type: String },
    totalLevels: { type: Number, default: 4, min: 1, max: 8 },
    coverImageUrl: { type: String }, // ← NEW
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Programme = model<IProgramme>("Programme", ProgrammeSchema);
