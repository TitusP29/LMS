import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { SubmitFaqSchema, AnswerFaqSchema, FaqIdParamSchema } from '../schemas/lms.schemas.js';
import { getFaqs, postQuestion, patchFaqAnswer } from '../controllers/faq.controller.js';
import { mutationLimiter } from '../middleware/rateLimiters.js';

export const faqsRouter = Router();
faqsRouter.use(requireAuth);

faqsRouter.get('/', getFaqs);
faqsRouter.post('/', mutationLimiter, validate(SubmitFaqSchema), postQuestion);

// Admin-only: answer and publish a FAQ
faqsRouter.patch(
  '/:id/answer',
  requireRole('admin'),
  mutationLimiter,
  validate(FaqIdParamSchema, 'params'),
  validate(AnswerFaqSchema),
  patchFaqAnswer
);
