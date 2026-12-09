import { CertificateModel } from '../models/Certificate.model.js';
import { CertificateTemplateModel } from '../models/CertificateTemplate.model.js';
import { ChapterNoteModel } from '../models/ChapterNote.model.js';
import { CohortModel } from '../models/Cohort.model.js';
import { EnrollmentModel } from '../models/Enrollment.model.js';
import { FaqModel } from '../models/Faq.model.js';
import { ModuleModel } from '../models/Module.model.js';
import { NotificationModel } from '../models/Notification.model.js';
import { QuizAttemptModel } from '../models/QuizAttempt.model.js';
import { ScheduledSessionModel } from '../models/ScheduledSession.model.js';
import { UserModel } from '../models/User.model.js';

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
