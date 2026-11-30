import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export interface IChapterNote extends Document {
  externalId?: string;
  userId: Types.ObjectId;
  moduleId: Types.ObjectId;
  chapterId: string;
  content: string;
  updatedAtISO: string;
  createdAt: Date;
  updatedAt: Date;
}

const ChapterNoteSchema = new Schema<IChapterNote>(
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
    chapterId: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      default: '',
    },
    updatedAtISO: {
      type: String,
      required: true,
    },
  },
  {
    collection: 'chapter_notes',
    timestamps: true,
  }
);

ChapterNoteSchema.index(
  { userId: 1, moduleId: 1, chapterId: 1 },
  { unique: true }
);
ChapterNoteSchema.index({ content: 'text' });

export const ChapterNoteModel: Model<IChapterNote> =
  (mongoose.models.ChapterNote as Model<IChapterNote>) ||
  mongoose.model<IChapterNote>('ChapterNote', ChapterNoteSchema);
