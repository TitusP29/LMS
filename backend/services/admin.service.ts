import { Types } from 'mongoose';
import { UserModel } from '../models/User.model.js';
import { EnrollmentModel } from '../models/Enrollment.model.js';
import { CohortModel } from '../models/Cohort.model.js';
import { ModuleModel } from '../models/Module.model.js';
import { NotificationModel } from '../models/Notification.model.js';
import { AdminEnrollStudentDto } from '../schemas/lms.schemas.js';
import { createError } from '../middleware/errorHandler.js';

export async function adminEnrollStudent(dto: AdminEnrollStudentDto) {
  const cohort = await CohortModel.findById(dto.cohortId);
  if (!cohort) throw createError('Cohort not found.', 404);

  const module = await ModuleModel.findById(dto.moduleId);
  if (!module) throw createError('Module not found.', 404);

  // Find or create user (without password — Supabase handles auth)
  let user = await UserModel.findOne({ email: dto.email });
  if (!user) {
    user = await UserModel.create({
      email: dto.email,
      name: dto.name,
      role: 'learner',
      cohortId: new Types.ObjectId(dto.cohortId),
      joinedAt: new Date().toISOString().slice(0, 10),
    });
  } else {
    // Update cohort if needed
    if (!user.cohortId || user.cohortId.toString() !== dto.cohortId) {
      user.cohortId = new Types.ObjectId(dto.cohortId);
      await user.save();
    }
  }

  const now = new Date().toISOString();
  const enrollment = await EnrollmentModel.findOneAndUpdate(
    { userId: user._id, moduleId: new Types.ObjectId(dto.moduleId) },
    {
      $setOnInsert: {
        userId: user._id,
        moduleId: new Types.ObjectId(dto.moduleId),
        cohortId: new Types.ObjectId(dto.cohortId),
        enrolledAt: now,
        lastAccessedAt: now,
        completedChapterIds: [],
        timeSpentMinutes: 0,
        lastAccessedChapterId: '',
      },
    },
    { upsert: true, new: true }
  );

  // Create a welcome notification
  await NotificationModel.create({
    userId: user._id,
    title: `Enrolled: ${module.title}`,
    detail: `You have been enrolled in "${module.title}" by an administrator.`,
    createdAtDate: new Date().toISOString().slice(0, 10),
    read: false,
    targetRoute: '/my-learning',
  });

  return { user, enrollment, cohort, module };
}

export async function getAdminAnalytics() {
  const [totalUsers, totalModules, totalEnrollments, publishedModules] = await Promise.all([
    UserModel.countDocuments({ role: 'learner' }),
    ModuleModel.countDocuments(),
    EnrollmentModel.countDocuments(),
    ModuleModel.countDocuments({ status: 'Published' }),
  ]);

  return { totalUsers, totalModules, totalEnrollments, publishedModules };
}

export async function listCohorts() {
  return CohortModel.find().sort({ startDate: -1 }).lean();
}
