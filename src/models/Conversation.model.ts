import { Schema, model, Document, Types } from 'mongoose';

export interface IMessage {
  role:      'user' | 'assistant';
  content:   string;
  createdAt: Date;
}

export interface IConversation extends Document {
  userId:    Types.ObjectId;
  courseId?: Types.ObjectId;
  title:     string;
  mode:      'tutor' | 'quiz' | 'debug' | 'summarize' | 'explain';
  messages:  IMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    role:      { type: String, enum: ['user', 'assistant'], required: true },
    content:   { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const ConversationSchema = new Schema<IConversation>(
  {
    userId:   { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course' },
    title:    { type: String, default: 'New Conversation' },
    mode:     {
      type:    String,
      enum:    ['tutor', 'quiz', 'debug', 'summarize', 'explain'],
      default: 'tutor',
    },
    messages: { type: [MessageSchema], default: [] },
  },
  { timestamps: true },
);

ConversationSchema.index({ userId: 1, updatedAt: -1 });

export const Conversation = model<IConversation>('Conversation', ConversationSchema);