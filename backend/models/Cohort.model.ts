import mongoose, { Document, Model, Schema } from 'mongoose';

export type CohortStatus = 'Active' | 'Upcoming' | 'Completed';

export interface ICohort extends Document {
  externalId?: string;
  name: string;
  track: string;
  startDate: string;
  status: CohortStatus;
  createdAt: Date;
  updatedAt: Date;
}

const CohortSchema = new Schema<ICohort>(
  {
    externalId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    track: {
      type: String,
      required: true,
      trim: true,
    },
    startDate: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Upcoming', 'Completed'],
      default: 'Upcoming',
      index: true,
    },
  },
  {
    collection: 'cohorts',
    timestamps: true,
  }
);

export const CohortModel: Model<ICohort> =
  (mongoose.models.Cohort as Model<ICohort>) ||
  mongoose.model<ICohort>('Cohort', CohortSchema);
