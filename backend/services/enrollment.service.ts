import { Types } from 'mongoose';
import { EnrollmentModel, IEnrollment } from '../models/Enrollment.model.js';
import { CertificateModel } from '../models/Certificate.model.js';
import { CertificateTemplateModel } from '../models/CertificateTemplate.model.js';
import { ModuleModel } from '../models/Module.model.js';
import { UserModel } from '../models/User.model.js';
import { EnrollDto, IssueCertificateDto, CertificateTemplateDto } from '../schemas/lms.schemas.js';
import { createError } from '../middleware/errorHandler.js';
import { nanoid } from '../utils/nanoid.js';

export async function enrollUser(userId: Types.ObjectId, dto: EnrollDto): Promise<IEnrollment> {
  const module = await ModuleModel.findById(dto.moduleId);
  if (!module) throw createError('Module not found.', 404);
  if (module.status !== 'Published') throw createError('Module is not available for enrollment.', 400);

  const now = new Date().toISOString();

  const enrollment = await EnrollmentModel.findOneAndUpdate(
    { userId, moduleId: new Types.ObjectId(dto.moduleId) },
    {
      $setOnInsert: {
        userId,
        moduleId: new Types.ObjectId(dto.moduleId),
        cohortId: dto.cohortId ? new Types.ObjectId(dto.cohortId) : null,
        enrolledAt: now,
        lastAccessedAt: now,
        completedChapterIds: [],
        timeSpentMinutes: 0,
        lastAccessedChapterId: '',
      },
    },
    { upsert: true, new: true }
  );

  return enrollment;
}

export async function getUserEnrollments(userId: Types.ObjectId): Promise<IEnrollment[]> {
  return EnrollmentModel.find({ userId }).lean();
}

export async function markChapterComplete(
  userId: Types.ObjectId,
  enrollmentId: string,
  chapterId: string
): Promise<IEnrollment> {
  const enrollment = await EnrollmentModel.findOneAndUpdate(
    { _id: enrollmentId, userId },
    {
      $addToSet: { completedChapterIds: chapterId },
      $set: { lastAccessedAt: new Date().toISOString() },
    },
    { new: true, runValidators: true }
  );
  if (!enrollment) throw createError('Enrollment not found.', 404);
  return enrollment;
}

export async function logStudyTime(
  userId: Types.ObjectId,
  enrollmentId: string,
  minutes: number
): Promise<IEnrollment> {
  const enrollment = await EnrollmentModel.findOneAndUpdate(
    { _id: enrollmentId, userId },
    {
      $inc: { timeSpentMinutes: minutes },
      $set: { lastAccessedAt: new Date().toISOString() },
    },
    { new: true }
  );
  if (!enrollment) throw createError('Enrollment not found.', 404);
  return enrollment;
}

export async function setLastAccessedChapter(
  userId: Types.ObjectId,
  enrollmentId: string,
  chapterId: string
): Promise<IEnrollment> {
  const enrollment = await EnrollmentModel.findOneAndUpdate(
    { _id: enrollmentId, userId },
    {
      $set: {
        lastAccessedChapterId: chapterId,
        lastAccessedAt: new Date().toISOString(),
      },
    },
    { new: true }
  );
  if (!enrollment) throw createError('Enrollment not found.', 404);
  return enrollment;
}

// ─── Certificates ──────────────────────────────────────────────────────────────

export async function getUserCertificates(userId: Types.ObjectId) {
  return CertificateModel.find({ userId }).lean();
}

export async function issueCertificateManually(dto: IssueCertificateDto, issuedByName: string) {
  const user = await UserModel.findById(dto.userId);
  if (!user) throw createError('User not found.', 404);

  const module = await ModuleModel.findById(dto.moduleId);
  if (!module) throw createError('Module not found.', 404);

  const existing = await CertificateModel.findOne({
    userId: new Types.ObjectId(dto.userId),
    moduleId: new Types.ObjectId(dto.moduleId),
  });
  if (existing) throw createError('Certificate already issued for this user and module.', 409);

  const cert = await CertificateModel.create({
    credentialId: `CERT-${nanoid(12).toUpperCase()}`,
    userId: new Types.ObjectId(dto.userId),
    userName: user.name,
    moduleId: new Types.ObjectId(dto.moduleId),
    moduleTitle: module.title,
    moduleCode: module.code,
    issuedAt: new Date().toISOString(),
    issuedBy: issuedByName,
    templateName: dto.templateName,
    verificationNote: dto.verificationNote ?? '',
  });

  return cert;
}

export async function listCertificateTemplates() {
  return CertificateTemplateModel.find().lean();
}

export async function createCertificateTemplate(dto: CertificateTemplateDto) {
  const tpl = await CertificateTemplateModel.create({
    ...dto,
    uploadedAt: new Date().toISOString(),
  });
  return tpl;
}
