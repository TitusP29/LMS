import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export interface INotification extends Document {
  externalId?: string;
  userId: Types.ObjectId;
  title: string;
  detail: string;
  createdAtDate: string;
  read: boolean;
  targetRoute?: string;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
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
    detail: {
      type: String,
      required: true,
    },
    createdAtDate: {
      type: String,
      required: true,
    },
    read: {
      type: Boolean,
      default: false,
    },
    targetRoute: {
      type: String,
      default: '/dashboard',
    },
  },
  {
    collection: 'notifications',
    timestamps: true,
  }
);

NotificationSchema.index({ userId: 1, read: 1, createdAt: -1 });

export const NotificationModel: Model<INotification> =
  (mongoose.models.Notification as Model<INotification>) ||
  mongoose.model<INotification>('Notification', NotificationSchema);
