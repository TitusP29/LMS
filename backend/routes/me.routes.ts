import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { UpdateProfileSchema } from '../schemas/lms.schemas.js';
import { getMe, updateMe } from '../controllers/me.controller.js';

export const meRouter = Router();

meRouter.use(requireAuth);

meRouter.get('/', getMe);
meRouter.patch('/', validate(UpdateProfileSchema), updateMe);
