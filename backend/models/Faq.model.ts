import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export type FaqStatus = 'Pending' | 'Published';

export interface IFaq extends Document {
  externalId?: string;
  question: string;
  answer: string;
  authorName: string;
  authorId: Types.ObjectId;
  moduleTitle: string;
  status: FaqStatus;
  createdAtDate: string;
  answeredAt?: string;
  createdAt: Date;
  updatedAt: Date;
}

const FaqSchema = new Schema<IFaq>(
  {
    externalId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    question: {
      type: String,
      required: true,
      trim: true,
    },
    answer: {
      type: String,
      default: '',
    },
    authorName: {
      type: String,
      required: true,
      trim: true,
    },
    authorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    moduleTitle: {
      type: String,
      default: 'General Support',
    },
    status: {
      type: String,
      enum: ['Pending', 'Published'],
      default: 'Pending',
      index: true,
    },
    createdAtDate: {
      type: String,
      required: true,
    },
    answeredAt: {
      type: String,
      default: '',
    },
  },
  {
    collection: 'faqs',
    timestamps: true,
  }
);

FaqSchema.index({ status: 1, createdAt: -1 });

export const FaqModel: Model<IFaq> =
  (mongoose.models.Faq as Model<IFaq>) ||
  mongoose.model<IFaq>('Faq', FaqSchema);
