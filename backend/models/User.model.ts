import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export type UserRole = 'learner' | 'admin';

export interface IUser extends Document {
  externalId?: string;
  email: string;
  passwordHash?: string;
  name: string;
  role: UserRole;
  headline: string;
  avatarUrl: string;
  streakDays: number;
  cohortId?: Types.ObjectId | null;
  joinedAt: string;
  weeklyGoalHours: number;
  emailDigestEnabled: boolean;
  autoAdvanceChapters: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    externalId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      select: false,
      default: '',
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['learner', 'admin'],
      default: 'learner',
      index: true,
    },
    headline: {
      type: String,
      default: 'Systems Engineering Practitioner',
      trim: true,
    },
    avatarUrl: {
      type: String,
      default: '',
    },
    streakDays: {
      type: Number,
      default: 1,
      min: 0,
    },
    cohortId: {
      type: Schema.Types.ObjectId,
      ref: 'Cohort',
      default: null,
      index: true,
    },
    joinedAt: {
      type: String,
      required: true,
    },
    weeklyGoalHours: {
      type: Number,
      default: 6,
      min: 1,
      max: 60,
    },
    emailDigestEnabled: {
      type: Boolean,
      default: true,
    },
    autoAdvanceChapters: {
      type: Boolean,
      default: true,
    },
  },
  {
    collection: 'users',
    timestamps: true,
  }
);

export const UserModel: Model<IUser> =
  (mongoose.models.User as Model<IUser>) ||
  mongoose.model<IUser>('User', UserSchema);
