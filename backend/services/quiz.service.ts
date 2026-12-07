import { Types } from 'mongoose';
import { QuizAttemptModel } from '../models/QuizAttempt.model.js';
import { ModuleModel } from '../models/Module.model.js';
import { EnrollmentModel } from '../models/Enrollment.model.js';
import { CertificateModel } from '../models/Certificate.model.js';
import { CertificateTemplateModel } from '../models/CertificateTemplate.model.js';
import { UserModel } from '../models/User.model.js';
import { SubmitQuizDto } from '../schemas/lms.schemas.js';
import { createError } from '../middleware/errorHandler.js';
import { nanoid } from '../utils/nanoid.js';

export async function submitQuiz(
  userId: Types.ObjectId,
  moduleId: string,
  dto: SubmitQuizDto
) {
  const module = await ModuleModel.findById(moduleId).select('quiz quizPassingScore title code status');
  if (!module) throw createError('Module not found.', 404);
  if (module.status !== 'Published') throw createError('Module is not available.', 400);
  if (!module.quiz || module.quiz.length === 0) {
    throw createError('This module has no quiz.', 400);
  }

  const totalCount = module.quiz.length;
  let correctCount = 0;

  for (const question of module.quiz) {
    const questionId = (question as { _id?: Types.ObjectId })._id?.toString();
    const externalId = question.externalId;
    const key = questionId && dto.selectedAnswers[questionId] !== undefined ? questionId : externalId;
    if (dto.selectedAnswers[key] === question.correctIndex) {
      correctCount++;
    }
  }

  const scorePercent = Math.round((correctCount / totalCount) * 100);
  const passed = scorePercent >= module.quizPassingScore;
  const now = new Date().toISOString();

  const attempt = await QuizAttemptModel.create({
    userId,
    moduleId: new Types.ObjectId(moduleId),
    scorePercent,
    correctCount,
    totalCount,
    passed,
    selectedAnswers: dto.selectedAnswers,
    attemptedAt: now,
  });

  // Auto-issue certificate if passed and no certificate exists yet
  let certificate = null;
  if (passed) {
    const alreadyIssued = await CertificateModel.findOne({
      userId,
      moduleId: new Types.ObjectId(moduleId),
    });

    if (!alreadyIssued) {
      const user = await UserModel.findById(userId).select('name');
      const template = await CertificateTemplateModel.findOne().sort({ createdAt: -1 });

      certificate = await CertificateModel.create({
        credentialId: `CERT-${nanoid(12).toUpperCase()}`,
        userId,
        userName: user?.name ?? 'Learner',
        moduleId: new Types.ObjectId(moduleId),
        moduleTitle: module.title,
        moduleCode: module.code,
        issuedAt: now,
        issuedBy: 'Intergrid IT — Learning Platform',
        templateName: template?.name ?? 'Standard Certificate',
        verificationNote: '',
      });

      // Update enrollment to record completion
      await EnrollmentModel.findOneAndUpdate(
        { userId, moduleId: new Types.ObjectId(moduleId) },
        { $set: { lastAccessedAt: now } }
      );
    }
  }

  return { attempt, certificate };
}

export async function getQuizAttempts(userId: Types.ObjectId, moduleId: string) {
  return QuizAttemptModel.find({ userId, moduleId: new Types.ObjectId(moduleId) })
    .sort({ attemptedAt: -1 })
    .lean();
}
