import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export interface ICertificate extends Document {
  externalId?: string;
  credentialId: string;
  userId: Types.ObjectId;
  userName: string;
  moduleId: Types.ObjectId;
  moduleTitle: string;
  moduleCode: string;
  issuedAt: string;
  issuedBy: string;
  templateName: string;
  verificationNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CertificateSchema = new Schema<ICertificate>(
  {
    externalId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    credentialId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    userName: {
      type: String,
      required: true,
      trim: true,
    },
    moduleId: {
      type: Schema.Types.ObjectId,
      ref: 'Module',
      required: true,
    },
    moduleTitle: {
      type: String,
      required: true,
    },
    moduleCode: {
      type: String,
      required: true,
    },
    issuedAt: {
      type: String,
      required: true,
    },
    issuedBy: {
      type: String,
      required: true,
    },
    templateName: {
      type: String,
      required: true,
    },
    verificationNote: {
      type: String,
      default: '',
    },
  },
  {
    collection: 'certificates',
    timestamps: true,
  }
);

CertificateSchema.index({ userId: 1, moduleId: 1 }, { unique: true });

export const CertificateModel: Model<ICertificate> =
  (mongoose.models.Certificate as Model<ICertificate>) ||
  mongoose.model<ICertificate>('Certificate', CertificateSchema);
