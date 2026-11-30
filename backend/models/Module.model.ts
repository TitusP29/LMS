import mongoose, { Document, Model, Schema } from 'mongoose';

export type ModuleCategory =
  | 'Cloud & DevOps'
  | 'Systems Engineering'
  | 'Cybersecurity'
  | 'Data Architecture';

export type DifficultyLevel = 'Foundational' | 'Intermediate' | 'Advanced';

export type CourseStatus = 'Published' | 'Draft' | 'Archived';

export type StudyResourceType =
  | 'Document'
  | 'Code Lab'
  | 'Reference PDF'
  | 'Cheat Sheet'
  | 'External Link';

export interface IStudyResource {
  externalId?: string;
  title: string;
  type: StudyResourceType;
  sizeLabel: string;
  urlOrContent: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface IContentSection {
  heading: string;
  body: string;
  codeBlock?: {
    language: string;
    code: string;
  };
}

export interface IChapter {
  externalId: string;
  order: number;
  title: string;
  durationMinutes: number;
  summary: string;
  sections: IContentSection[];
  keyTakeaways: string[];
  studyMaterials: IStudyResource[];
}

export interface IQuizQuestion {
  externalId: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface IModule extends Document {
  externalId?: string;
  code: string;
  title: string;
  category: ModuleCategory;
  difficulty: DifficultyLevel;
  status: CourseStatus;
  instructor: string;
  description: string;
  outcomes: string[];
  chapters: IChapter[];
  additionalMaterials: IStudyResource[];
  quizPassingScore: number;
  quiz: IQuizQuestion[];
  createdAt: Date;
  updatedAt: Date;
}

const StudyResourceSchema = new Schema<IStudyResource>(
  {
    externalId: { type: String, trim: true },
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['Document', 'Code Lab', 'Reference PDF', 'Cheat Sheet', 'External Link'],
      required: true,
    },
    sizeLabel: { type: String, required: true },
    urlOrContent: { type: String, required: true },
    uploadedAt: { type: String, required: true },
    uploadedBy: { type: String, required: true },
  },
  { _id: true }
);

const ContentSectionSchema = new Schema<IContentSection>(
  {
    heading: { type: String, required: true },
    body: { type: String, required: true },
    codeBlock: {
      language: { type: String },
      code: { type: String },
    },
  },
  { _id: false }
);

const ChapterSchema = new Schema<IChapter>(
  {
    externalId: { type: String, required: true, trim: true },
    order: { type: Number, required: true, min: 1 },
    title: { type: String, required: true, trim: true },
    durationMinutes: { type: Number, required: true, min: 1 },
    summary: { type: String, required: true },
    sections: { type: [ContentSectionSchema], default: [] },
    keyTakeaways: { type: [String], default: [] },
    studyMaterials: { type: [StudyResourceSchema], default: [] },
  },
  { _id: true }
);

const QuizQuestionSchema = new Schema<IQuizQuestion>(
  {
    externalId: { type: String, required: true, trim: true },
    prompt: { type: String, required: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true, min: 0 },
    explanation: { type: String, required: true },
  },
  { _id: true }
);

const ModuleSchema = new Schema<IModule>(
  {
    externalId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: [
        'Cloud & DevOps',
        'Systems Engineering',
        'Cybersecurity',
        'Data Architecture',
      ],
      required: true,
      index: true,
    },
    difficulty: {
      type: String,
      enum: ['Foundational', 'Intermediate', 'Advanced'],
      required: true,
    },
    status: {
      type: String,
      enum: ['Published', 'Draft', 'Archived'],
      default: 'Draft',
      index: true,
    },
    instructor: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    outcomes: {
      type: [String],
      default: [],
    },
    chapters: {
      type: [ChapterSchema],
      default: [],
    },
    additionalMaterials: {
      type: [StudyResourceSchema],
      default: [],
    },
    quizPassingScore: {
      type: Number,
      default: 75,
      min: 0,
      max: 100,
    },
    quiz: {
      type: [QuizQuestionSchema],
      default: [],
    },
  },
  {
    collection: 'modules',
    timestamps: true,
  }
);

ModuleSchema.index({ status: 1, category: 1 });
ModuleSchema.index({
  title: 'text',
  description: 'text',
  'chapters.title': 'text',
});

export const ModuleModel: Model<IModule> =
  (mongoose.models.Module as Model<IModule>) ||
  mongoose.model<IModule>('Module', ModuleSchema);
