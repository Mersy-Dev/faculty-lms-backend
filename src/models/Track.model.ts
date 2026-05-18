import { Schema, model, Document, Types } from 'mongoose';

export interface ITrack extends Document {
  _id:          Types.ObjectId;
  programmeId:  Types.ObjectId;   // parent programme
  name:         string;           // e.g. "Frontend", "Machine Learning"
  code:         string;           // e.g. "FE", "ML"
  description?: string;
  orderIndex:   number;           // display ordering within a programme
  isActive:     boolean;
  createdAt:    Date;
  updatedAt:    Date;
}

const TrackSchema = new Schema<ITrack>(
  {
    programmeId:  { type: Schema.Types.ObjectId, ref: 'Programme', required: true, index: true },
    name:         { type: String, required: true, trim: true },
    code:         { type: String, required: true, trim: true, uppercase: true },
    description:  { type: String },
    orderIndex:   { type: Number, default: 0 },
    isActive:     { type: Boolean, default: true },
  },
  { timestamps: true },
);

// code must be unique within a programme (e.g. two programmes can both have "FE")
TrackSchema.index({ programmeId: 1, code: 1 }, { unique: true });
TrackSchema.index({ programmeId: 1, orderIndex: 1 });

export const Track = model<ITrack>('Track', TrackSchema);