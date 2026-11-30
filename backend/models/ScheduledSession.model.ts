import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export type ScheduledSessionKind = 'Study Session' | 'Quiz Target';

export interface IScheduledSession extends Document {
  externalId?: string;
  userId: Types.ObjectId;
  title: string;
  moduleId: Types.ObjectId;
  dateISO: string;
  timeLabel: string;
  kind: ScheduledSessionKind;
  createdAt: Date;
  updatedAt: Date;
}

const ScheduledSessionSchema = new Schema<IScheduledSession>(
  {
    externalId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    moduleId: {
      type: Schema.Types.ObjectId,
      ref: 'Module',
      required: true,
    },
    dateISO: {
      type: String,
      required: true,
    },
    timeLabel: {
      type: String,
      required: true,
    },
    kind: {
      type: String,
      enum: ['Study Session', 'Quiz Target'],
      required: true,
    },
  },
  {
    collection: 'scheduled_sessions',
    timestamps: true,
  }
);

ScheduledSessionSchema.index({ userId: 1, dateISO: 1 });

export const ScheduledSessionModel: Model<IScheduledSession> =
  (mongoose.models.ScheduledSession as Model<IScheduledSession>) ||
  mongoose.model<IScheduledSession>('ScheduledSession', ScheduledSessionSchema);
