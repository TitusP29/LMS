import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ModuleQuerySchema, ModuleIdParamSchema, UpdateModuleStatusSchema } from '../schemas/lms.schemas.js';
import { getModules, getModule, patchModuleStatus } from '../controllers/module.controller.js';
import { mutationLimiter } from '../middleware/rateLimiters.js';

export const modulesRouter = Router();

// Public listing (auth optional — service filters by published for non-admins)
modulesRouter.get('/', validate(ModuleQuerySchema, 'query'), getModules);

// Requires auth for full detail
modulesRouter.get('/:id', requireAuth, validate(ModuleIdParamSchema, 'params'), getModule);

// Admin-only status mutation
modulesRouter.patch(
  '/:id/status',
  requireAuth,
  requireRole('admin'),
  mutationLimiter,
  validate(UpdateModuleStatusSchema),
  patchModuleStatus
);
