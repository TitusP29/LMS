import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { AdminEnrollStudentSchema } from '../schemas/lms.schemas.js';
import { enrollStudent, getAnalytics, getCohorts } from '../controllers/admin.controller.js';
import { mutationLimiter } from '../middleware/rateLimiters.js';

export const adminRouter = Router();
adminRouter.use(requireAuth);
adminRouter.use(requireRole('admin'));

adminRouter.get('/analytics', getAnalytics);
adminRouter.get('/cohorts', getCohorts);
adminRouter.post(
  '/enroll-student',
  mutationLimiter,
  validate(AdminEnrollStudentSchema),
  enrollStudent
);
