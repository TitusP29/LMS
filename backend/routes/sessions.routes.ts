import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { CreateSessionSchema, SessionIdParamSchema } from '../schemas/lms.schemas.js';
import { listSessions, addSession, removeSession } from '../controllers/session.controller.js';
import { mutationLimiter } from '../middleware/rateLimiters.js';

export const sessionsRouter = Router();
sessionsRouter.use(requireAuth);

sessionsRouter.get('/', listSessions);
sessionsRouter.post('/', mutationLimiter, validate(CreateSessionSchema), addSession);
sessionsRouter.delete(
  '/:id',
  validate(SessionIdParamSchema, 'params'),
  removeSession
);
