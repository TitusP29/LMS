import { CertificateModel } from '../models/Certificate.model.ts';
import { CertificateTemplateModel } from '../models/CertificateTemplate.model.ts';
import { ChapterNoteModel } from '../models/ChapterNote.model.ts';
import { CohortModel } from '../models/Cohort.model.ts';
import { EnrollmentModel } from '../models/Enrollment.model.ts';
import { FaqModel } from '../models/Faq.model.ts';
import { ModuleModel } from '../models/Module.model.ts';
import { NotificationModel } from '../models/Notification.model.ts';
import { QuizAttemptModel } from '../models/QuizAttempt.model.ts';
import { ScheduledSessionModel } from '../models/ScheduledSession.model.ts';
import { UserModel } from '../models/User.model.ts';

/**
 * Ensures all MongoDB collection indexes (unique constraints, compound keys,
 * and text search indexes) are synchronized across every model.
 */
export async function ensureDatabaseIndexes(): Promise<void> {
  await Promise.all([
    CohortModel.createIndexes(),
    UserModel.createIndexes(),
    ModuleModel.createIndexes(),
    EnrollmentModel.createIndexes(),
    ChapterNoteModel.createIndexes(),
    QuizAttemptModel.createIndexes(),
    CertificateTemplateModel.createIndexes(),
    CertificateModel.createIndexes(),
    FaqModel.createIndexes(),
    ScheduledSessionModel.createIndexes(),
    NotificationModel.createIndexes(),
  ]);
}
