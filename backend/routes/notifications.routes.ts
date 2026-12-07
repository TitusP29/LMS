import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { NotificationIdParamSchema } from '../schemas/lms.schemas.js';
import {
  listNotifications,
  readNotification,
  readAllNotifications,
} from '../controllers/session.controller.js';

export const notificationsRouter = Router();
notificationsRouter.use(requireAuth);

notificationsRouter.get('/', listNotifications);
notificationsRouter.patch('/read-all', readAllNotifications);
notificationsRouter.patch(
  '/:id/read',
  validate(NotificationIdParamSchema, 'params'),
  readNotification
);
