import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  EnrollSchema,
  EnrollmentIdParamSchema,
  CompleteChapterSchema,
  LogStudyTimeSchema,
  SetLastChapterSchema,
} from '../schemas/lms.schemas.js';
import {
  enroll,
  listEnrollments,
  completeChapter,
  addStudyTime,
  updateLastChapter,
} from '../controllers/enrollment.controller.js';
import { mutationLimiter } from '../middleware/rateLimiters.js';

export const enrollmentsRouter = Router();
enrollmentsRouter.use(requireAuth);

enrollmentsRouter.get('/', listEnrollments);
enrollmentsRouter.post('/', mutationLimiter, validate(EnrollSchema), enroll);

enrollmentsRouter.patch(
  '/:id/complete-chapter',
  validate(EnrollmentIdParamSchema, 'params'),
  validate(CompleteChapterSchema),
  completeChapter
);

enrollmentsRouter.patch(
  '/:id/study-time',
  validate(EnrollmentIdParamSchema, 'params'),
  validate(LogStudyTimeSchema),
  addStudyTime
);

enrollmentsRouter.patch(
  '/:id/last-chapter',
  validate(EnrollmentIdParamSchema, 'params'),
  validate(SetLastChapterSchema),
  updateLastChapter
);
