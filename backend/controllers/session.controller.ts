import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import {
  getUserSessions,
  createSession,
  deleteSession,
  getUserNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../services/session.service.js';
import { getUserBySupabaseId } from '../services/user.service.js';
import { CreateSessionDto } from '../schemas/lms.schemas.js';
import { createError } from '../middleware/errorHandler.js';

async function resolveUserId(supabaseId: string): Promise<Types.ObjectId> {
  const user = await getUserBySupabaseId(supabaseId);
  if (!user) throw createError('User profile not found.', 404);
  return user._id as Types.ObjectId;
}

// ─── Sessions ─────────────────────────────────────────────────────────────────

export async function listSessions(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = await resolveUserId(req.user!.sub);
    const sessions = await getUserSessions(userId);
    res.json({ success: true, data: sessions });
  } catch (err) {
    next(err);
  }
}

export async function addSession(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = await resolveUserId(req.user!.sub);
    const dto = req.body as CreateSessionDto;
    const session = await createSession(userId, dto);
    res.status(201).json({ success: true, data: session });
  } catch (err) {
    next(err);
  }
}

export async function removeSession(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = await resolveUserId(req.user!.sub);
    await deleteSession(userId, req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// ─── Notifications ────────────────────────────────────────────────────────────

export async function listNotifications(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = await resolveUserId(req.user!.sub);
    const notifications = await getUserNotifications(userId);
    res.json({ success: true, data: notifications });
  } catch (err) {
    next(err);
  }
}

export async function readNotification(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = await resolveUserId(req.user!.sub);
    const notif = await markNotificationRead(userId, req.params.id);
    res.json({ success: true, data: notif });
  } catch (err) {
    next(err);
  }
}

export async function readAllNotifications(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = await resolveUserId(req.user!.sub);
    await markAllNotificationsRead(userId);
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    next(err);
  }
}
