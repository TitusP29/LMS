import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ModuleIdParamSchema, SubmitQuizSchema } from '../schemas/lms.schemas.js';
import { postQuizAttempt, listQuizAttempts } from '../controllers/quiz.controller.js';
import { mutationLimiter } from '../middleware/rateLimiters.js';

export const quizRouter = Router();
quizRouter.use(requireAuth);

quizRouter.get(
  '/:id/quiz-attempts',
  validate(ModuleIdParamSchema, 'params'),
  listQuizAttempts
);

quizRouter.post(
  '/:id/quiz-attempts',
  mutationLimiter,
  validate(ModuleIdParamSchema, 'params'),
  validate(SubmitQuizSchema),
  postQuizAttempt
);
