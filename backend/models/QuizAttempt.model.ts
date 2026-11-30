import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export interface IQuizAttempt extends Document {
  externalId?: string;
  userId: Types.ObjectId;
  moduleId: Types.ObjectId;
  scorePercent: number;
  correctCount: number;
  totalCount: number;
  passed: boolean;
  selectedAnswers: Map<string, number>;
  attemptedAt: string;
  createdAt: Date;
  updatedAt: Date;
}

const QuizAttemptSchema = new Schema<IQuizAttempt>(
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
    scorePercent: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    correctCount: {
      type: Number,
      required: true,
      min: 0,
    },
    totalCount: {
      type: Number,
      required: true,
      min: 1,
    },
    passed: {
      type: Boolean,
      required: true,
    },
    selectedAnswers: {
      type: Map,
      of: Number,
      required: true,
      default: {},
    },
    attemptedAt: {
      type: String,
      required: true,
    },
  },
  {
    collection: 'quiz_attempts',
    timestamps: true,
  }
);

QuizAttemptSchema.index({ userId: 1, moduleId: 1, attemptedAt: -1 });

export const QuizAttemptModel: Model<IQuizAttempt> =
  (mongoose.models.QuizAttempt as Model<IQuizAttempt>) ||
  mongoose.model<IQuizAttempt>('QuizAttempt', QuizAttemptSchema);
