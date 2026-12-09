import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { mutationLimiter } from '../middleware/rateLimiters.js';
import { SignInSchema, SignUpSchema } from '../schemas/lms.schemas.js';
import { signin, signup } from '../controllers/auth.controller.js';

export const authRouter = Router();

authRouter.post('/signup', mutationLimiter, validate(SignUpSchema), signup);
authRouter.post('/signin', mutationLimiter, validate(SignInSchema), signin);
