import mongoose, { Document, Model, Schema } from 'mongoose';

export interface ICertificateTemplate extends Document {
  externalId?: string;
  name: string;
  issuerTitle: string;
  sealCode: string;
  uploadedAt: string;
  createdAt: Date;
  updatedAt: Date;
}

const CertificateTemplateSchema = new Schema<ICertificateTemplate>(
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
      unique: true,
      trim: true,
    },
    issuerTitle: {
      type: String,
      required: true,
      trim: true,
    },
    sealCode: {
      type: String,
      required: true,
      trim: true,
    },
    uploadedAt: {
      type: String,
      required: true,
    },
  },
  {
    collection: 'certificate_templates',
    timestamps: true,
  }
);

export const CertificateTemplateModel: Model<ICertificateTemplate> =
  (mongoose.models.CertificateTemplate as Model<ICertificateTemplate>) ||
  mongoose.model<ICertificateTemplate>(
    'CertificateTemplate',
    CertificateTemplateSchema
  );
