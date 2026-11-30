import 'dotenv/config';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { Types } from 'mongoose';
import { SEED_STATE } from '../../frontend/src/data/seedData.ts';
import { connectMongoDB, disconnectMongoDB } from '../config/db.ts';
import { ensureDatabaseIndexes } from '../database/ensureIndexes.ts';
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
 * Idempotently seeds all 11 Intergrid IT LMS MongoDB collections using SEED_STATE.
 * Safe to run multiple times without creating duplicate records.
 */
export async function seedMongoDatabase(): Promise<{
  cohorts: number;
  users: number;
  modules: number;
  enrollments: number;
  notes: number;
  quizAttempts: number;
  certificateTemplates: number;
  certificates: number;
  faqs: number;
  scheduledSessions: number;
  notifications: number;
}> {
  await ensureDatabaseIndexes();

  const cohortIdMap = new Map<string, Types.ObjectId>();
  for (const cohort of SEED_STATE.cohorts) {
    const doc = await CohortModel.findOneAndUpdate(
      { externalId: cohort.id },
      {
        $setOnInsert: {
          externalId: cohort.id,
          name: cohort.name,
          track: cohort.track,
          startDate: cohort.startDate,
          status: cohort.status,
        },
      },
      { upsert: true, new: true }
    );
    cohortIdMap.set(cohort.id, doc._id as Types.ObjectId);
  }

  const userIdMap = new Map<string, Types.ObjectId>();
  for (const user of SEED_STATE.users) {
    const cohortObjectId = user.cohortId ? cohortIdMap.get(user.cohortId) ?? null : null;
    const doc = await UserModel.findOneAndUpdate(
      { email: user.email.toLowerCase() },
      {
        $setOnInsert: {
          externalId: user.id,
          email: user.email.toLowerCase(),
          name: user.name,
          role: user.role,
          headline: user.headline,
          avatarUrl: user.avatarUrl,
          streakDays: user.streakDays,
          cohortId: cohortObjectId,
          joinedAt: user.joinedAt,
          weeklyGoalHours: user.weeklyGoalHours,
          emailDigestEnabled: user.emailDigestEnabled,
          autoAdvanceChapters: user.autoAdvanceChapters ?? true,
        },
      },
      { upsert: true, new: true }
    );
    userIdMap.set(user.id, doc._id as Types.ObjectId);
  }

  const moduleIdMap = new Map<string, Types.ObjectId>();
  for (const mod of SEED_STATE.modules) {
    const doc = await ModuleModel.findOneAndUpdate(
      { code: mod.code.toUpperCase() },
      {
        $setOnInsert: {
          externalId: mod.id,
          code: mod.code.toUpperCase(),
          title: mod.title,
          category: mod.category,
          difficulty: mod.difficulty,
          status: mod.status,
          instructor: mod.instructor,
          description: mod.description,
          outcomes: mod.outcomes,
          chapters: mod.chapters.map((ch) => ({
            externalId: ch.id,
            order: ch.order,
            title: ch.title,
            durationMinutes: ch.durationMinutes,
            summary: ch.summary,
            sections: ch.sections,
            keyTakeaways: ch.keyTakeaways,
            studyMaterials: ch.studyMaterials.map((res) => ({
              externalId: res.id,
              title: res.title,
              type: res.type,
              sizeLabel: res.sizeLabel,
              urlOrContent: res.urlOrContent,
              uploadedAt: res.uploadedAt,
              uploadedBy: res.uploadedBy,
            })),
          })),
          additionalMaterials: mod.additionalMaterials.map((res) => ({
            externalId: res.id,
            title: res.title,
            type: res.type,
            sizeLabel: res.sizeLabel,
            urlOrContent: res.urlOrContent,
            uploadedAt: res.uploadedAt,
            uploadedBy: res.uploadedBy,
          })),
          quizPassingScore: mod.quizPassingScore,
          quiz: mod.quiz.map((q) => ({
            externalId: q.id,
            prompt: q.prompt,
            options: q.options,
            correctIndex: q.correctIndex,
            explanation: q.explanation,
          })),
        },
      },
      { upsert: true, new: true }
    );
    moduleIdMap.set(mod.id, doc._id as Types.ObjectId);
  }

  for (const enrollment of SEED_STATE.enrollments) {
    const userId = userIdMap.get(enrollment.userId);
    const moduleId = moduleIdMap.get(enrollment.moduleId);
    if (!userId || !moduleId) continue;

    await EnrollmentModel.findOneAndUpdate(
      { userId, moduleId },
      {
        $setOnInsert: {
          externalId: enrollment.id,
          userId,
          moduleId,
          cohortId: enrollment.cohortId
            ? cohortIdMap.get(enrollment.cohortId) ?? null
            : null,
          enrolledAt: enrollment.enrolledAt,
          completedChapterIds: enrollment.completedChapterIds,
          timeSpentMinutes: enrollment.timeSpentMinutes,
          lastAccessedChapterId: enrollment.lastAccessedChapterId,
          lastAccessedAt: enrollment.lastAccessedAt,
        },
      },
      { upsert: true, new: true }
    );
  }

  for (const note of SEED_STATE.notes) {
    const userId = userIdMap.get(note.userId);
    const moduleId = moduleIdMap.get(note.moduleId);
    if (!userId || !moduleId) continue;

    await ChapterNoteModel.findOneAndUpdate(
      { userId, moduleId, chapterId: note.chapterId },
      {
        $setOnInsert: {
          externalId: note.id,
          userId,
          moduleId,
          chapterId: note.chapterId,
          content: note.content,
          updatedAtISO: note.updatedAt,
        },
      },
      { upsert: true, new: true }
    );
  }

  for (const attempt of SEED_STATE.quizAttempts) {
    const userId = userIdMap.get(attempt.userId);
    const moduleId = moduleIdMap.get(attempt.moduleId);
    if (!userId || !moduleId) continue;

    await QuizAttemptModel.findOneAndUpdate(
      { externalId: attempt.id },
      {
        $setOnInsert: {
          externalId: attempt.id,
          userId,
          moduleId,
          scorePercent: attempt.scorePercent,
          correctCount: attempt.correctCount,
          totalCount: attempt.totalCount,
          passed: attempt.passed,
          selectedAnswers: attempt.selectedAnswers,
          attemptedAt: attempt.attemptedAt,
        },
      },
      { upsert: true, new: true }
    );
  }

  for (const tpl of SEED_STATE.certificateTemplates) {
    await CertificateTemplateModel.findOneAndUpdate(
      { name: tpl.name },
      {
        $setOnInsert: {
          externalId: tpl.id,
          name: tpl.name,
          issuerTitle: tpl.issuerTitle,
          sealCode: tpl.sealCode,
          uploadedAt: tpl.uploadedAt,
        },
      },
      { upsert: true, new: true }
    );
  }

  for (const cert of SEED_STATE.certificates) {
    const userId = userIdMap.get(cert.userId);
    const moduleId = moduleIdMap.get(cert.moduleId);
    if (!userId || !moduleId) continue;

    await CertificateModel.findOneAndUpdate(
      { credentialId: cert.credentialId },
      {
        $setOnInsert: {
          externalId: cert.id,
          credentialId: cert.credentialId,
          userId,
          userName: cert.userName,
          moduleId,
          moduleTitle: cert.moduleTitle,
          moduleCode: cert.moduleCode,
          issuedAt: cert.issuedAt,
          issuedBy: cert.issuedBy,
          templateName: cert.templateName,
          verificationNote: cert.verificationNote ?? '',
        },
      },
      { upsert: true, new: true }
    );
  }

  for (const faq of SEED_STATE.faqs) {
    const authorId = userIdMap.get(faq.authorId);
    if (!authorId) continue;

    await FaqModel.findOneAndUpdate(
      { externalId: faq.id },
      {
        $setOnInsert: {
          externalId: faq.id,
          question: faq.question,
          answer: faq.answer,
          authorName: faq.authorName,
          authorId,
          moduleTitle: faq.moduleTitle ?? 'General Support',
          status: faq.status,
          createdAtDate: faq.createdAt,
          answeredAt: faq.answeredAt ?? '',
        },
      },
      { upsert: true, new: true }
    );
  }

  for (const session of SEED_STATE.scheduledSessions) {
    const userId = userIdMap.get(session.userId);
    const moduleId = moduleIdMap.get(session.moduleId);
    if (!userId || !moduleId) continue;

    await ScheduledSessionModel.findOneAndUpdate(
      { externalId: session.id },
      {
        $setOnInsert: {
          externalId: session.id,
          userId,
          title: session.title,
          moduleId,
          dateISO: session.dateISO,
          timeLabel: session.timeLabel,
          kind: session.kind,
        },
      },
      { upsert: true, new: true }
    );
  }

  for (const notif of SEED_STATE.notifications) {
    const userId = userIdMap.get(notif.userId);
    if (!userId) continue;

    await NotificationModel.findOneAndUpdate(
      { externalId: notif.id },
      {
        $setOnInsert: {
          externalId: notif.id,
          userId,
          title: notif.title,
          detail: notif.detail,
          createdAtDate: notif.createdAt,
          read: notif.read,
          targetRoute: notif.targetRoute ?? '/dashboard',
        },
      },
      { upsert: true, new: true }
    );
  }

  return {
    cohorts: await CohortModel.countDocuments(),
    users: await UserModel.countDocuments(),
    modules: await ModuleModel.countDocuments(),
    enrollments: await EnrollmentModel.countDocuments(),
    notes: await ChapterNoteModel.countDocuments(),
    quizAttempts: await QuizAttemptModel.countDocuments(),
    certificateTemplates: await CertificateTemplateModel.countDocuments(),
    certificates: await CertificateModel.countDocuments(),
    faqs: await FaqModel.countDocuments(),
    scheduledSessions: await ScheduledSessionModel.countDocuments(),
    notifications: await NotificationModel.countDocuments(),
  };
}

// Allow direct CLI execution: `npx tsx backend/seed/seedDatabase.ts`
const isMainModule =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  connectMongoDB()
    .then(() => seedMongoDatabase())
    .then((counts) => {
      console.log('MongoDB seeded successfully:', counts);
      return disconnectMongoDB();
    })
    .catch((err) => {
      console.error('MongoDB seed failed:', err);
      process.exit(1);
    });
}
