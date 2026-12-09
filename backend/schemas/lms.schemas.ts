import { z } from 'zod';

// ─── User / Profile ────────────────────────────────────────────────────────────
export const UpdateProfileSchema = z.object({
  name: z.string().min(1).max(120).trim().optional(),
  headline: z.string().max(200).trim().optional(),
  avatarUrl: z.string().url().optional().or(z.literal('')),
  weeklyGoalHours: z.number().int().min(1).max(60).optional(),
  emailDigestEnabled: z.boolean().optional(),
  autoAdvanceChapters: z.boolean().optional(),
});

export type UpdateProfileDto = z.infer<typeof UpdateProfileSchema>;

// ─── Modules ──────────────────────────────────────────────────────────────────
export const ModuleQuerySchema = z.object({
  category: z
    .enum(['Cloud & DevOps', 'Systems Engineering', 'Cybersecurity', 'Data Architecture'])
    .optional(),
  difficulty: z.enum(['Foundational', 'Intermediate', 'Advanced']).optional(),
  status: z.enum(['Published', 'Draft', 'Archived']).optional(),
  search: z.string().max(200).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type ModuleQueryDto = z.infer<typeof ModuleQuerySchema>;

export const ModuleIdParamSchema = z.object({
  id: z.string().min(1),
});

export const UpdateModuleStatusSchema = z.object({
  status: z.enum(['Published', 'Draft', 'Archived']),
});

export type UpdateModuleStatusDto = z.infer<typeof UpdateModuleStatusSchema>;

// ─── Enrollments ──────────────────────────────────────────────────────────────
export const EnrollSchema = z.object({
  moduleId: z.string().min(1),
  cohortId: z.string().optional(),
});

export type EnrollDto = z.infer<typeof EnrollSchema>;

export const CompleteChapterSchema = z.object({
  chapterId: z.string().min(1),
});

export const LogStudyTimeSchema = z.object({
  minutes: z.number().int().min(1).max(1440),
});

export const SetLastChapterSchema = z.object({
  chapterId: z.string().min(1),
});

export const EnrollmentIdParamSchema = z.object({
  id: z.string().min(1),
});

// ─── Notes ────────────────────────────────────────────────────────────────────
export const UpsertNoteSchema = z.object({
  moduleId: z.string().min(1),
  chapterId: z.string().min(1),
  content: z.string().max(50_000),
});

export type UpsertNoteDto = z.infer<typeof UpsertNoteSchema>;

export const NoteQuerySchema = z.object({
  moduleId: z.string().min(1).optional(),
  chapterId: z.string().min(1).optional(),
});

// ─── Quiz Attempts ─────────────────────────────────────────────────────────────
export const SubmitQuizSchema = z.object({
  selectedAnswers: z.record(z.string(), z.number().int().min(0)),
});

export type SubmitQuizDto = z.infer<typeof SubmitQuizSchema>;

// ─── Certificates ─────────────────────────────────────────────────────────────
export const IssueCertificateSchema = z.object({
  userId: z.string().min(1),
  moduleId: z.string().min(1),
  templateName: z.string().min(1),
  verificationNote: z.string().max(500).optional(),
});

export type IssueCertificateDto = z.infer<typeof IssueCertificateSchema>;

export const CertificateTemplateSchema = z.object({
  name: z.string().min(1).max(120).trim(),
  issuerTitle: z.string().min(1).max(200).trim(),
  sealCode: z.string().min(1).max(50).trim(),
});

export type CertificateTemplateDto = z.infer<typeof CertificateTemplateSchema>;

// ─── FAQs ─────────────────────────────────────────────────────────────────────
export const SubmitFaqSchema = z.object({
  question: z.string().min(5).max(1000).trim(),
  moduleTitle: z.string().max(200).optional(),
});

export type SubmitFaqDto = z.infer<typeof SubmitFaqSchema>;

export const AnswerFaqSchema = z.object({
  answer: z.string().min(1).max(5000).trim(),
  publish: z.boolean(),
});

export type AnswerFaqDto = z.infer<typeof AnswerFaqSchema>;

export const FaqIdParamSchema = z.object({
  id: z.string().min(1),
});

export const FaqQuerySchema = z.object({
  status: z.enum(['Pending', 'Published']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

// ─── Scheduled Sessions ───────────────────────────────────────────────────────
export const CreateSessionSchema = z.object({
  title: z.string().min(1).max(200).trim(),
  moduleId: z.string().min(1),
  dateISO: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  timeLabel: z.string().min(1).max(50),
  kind: z.enum(['Study Session', 'Quiz Target']),
});

export type CreateSessionDto = z.infer<typeof CreateSessionSchema>;

export const SessionIdParamSchema = z.object({
  id: z.string().min(1),
});

// ─── Notifications ────────────────────────────────────────────────────────────
export const NotificationIdParamSchema = z.object({
  id: z.string().min(1),
});

// ─── Admin ────────────────────────────────────────────────────────────────────
export const AdminEnrollStudentSchema = z.object({
  name: z.string().min(1).max(120).trim(),
  email: z.string().email().toLowerCase().trim(),
  moduleId: z.string().min(1),
  cohortId: z.string().min(1),
});

export type AdminEnrollStudentDto = z.infer<typeof AdminEnrollStudentSchema>;

// ─── Authentication ───────────────────────────────────────────────────────────
export const SignUpSchema = z.object({
  name: z.string().min(1, 'Name is required').max(120).trim(),
  email: z.string().email('Valid email is required').toLowerCase().trim(),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
});

export type SignUpDto = z.infer<typeof SignUpSchema>;

export const SignInSchema = z.object({
  email: z.string().email('Valid email is required').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

export type SignInDto = z.infer<typeof SignInSchema>;
