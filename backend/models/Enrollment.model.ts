import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export interface IEnrollment extends Document {
  externalId?: string;
  userId: Types.ObjectId;
  moduleId: Types.ObjectId;
  cohortId?: Types.ObjectId | null;
  enrolledAt: string;
  completedChapterIds: string[];
  timeSpentMinutes: number;
  lastAccessedChapterId: string;
  lastAccessedAt: string;
  createdAt: Date;
  updatedAt: Date;
}

const EnrollmentSchema = new Schema<IEnrollment>(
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
    moduleId: {
      type: Schema.Types.ObjectId,
      ref: 'Module',
      required: true,
    },
    cohortId: {
      type: Schema.Types.ObjectId,
      ref: 'Cohort',
      default: null,
    },
    enrolledAt: {
      type: String,
      required: true,
    },
    completedChapterIds: {
      type: [String],
      default: [],
    },
    timeSpentMinutes: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastAccessedChapterId: {
      type: String,
      default: '',
    },
    lastAccessedAt: {
      type: String,
      required: true,
    },
  },
  {
    collection: 'enrollments',
    timestamps: true,
  }
);

EnrollmentSchema.index({ userId: 1, moduleId: 1 }, { unique: true });
EnrollmentSchema.index({ cohortId: 1, moduleId: 1 });

export const EnrollmentModel: Model<IEnrollment> =
  (mongoose.models.Enrollment as Model<IEnrollment>) ||
  mongoose.model<IEnrollment>('Enrollment', EnrollmentSchema);
