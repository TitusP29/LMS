import { Types } from 'mongoose';
import { ScheduledSessionModel } from '../models/ScheduledSession.model.js';
import { NotificationModel } from '../models/Notification.model.js';
import { CreateSessionDto } from '../schemas/lms.schemas.js';
import { createError } from '../middleware/errorHandler.js';

// ─── Sessions ─────────────────────────────────────────────────────────────────

export async function getUserSessions(userId: Types.ObjectId) {
  return ScheduledSessionModel.find({ userId }).sort({ dateISO: 1 }).lean();
}

export async function createSession(userId: Types.ObjectId, dto: CreateSessionDto) {
  const session = await ScheduledSessionModel.create({
    userId,
    title: dto.title,
    moduleId: new Types.ObjectId(dto.moduleId),
    dateISO: dto.dateISO,
    timeLabel: dto.timeLabel,
    kind: dto.kind,
  });
  return session;
}

export async function deleteSession(userId: Types.ObjectId, sessionId: string) {
  const session = await ScheduledSessionModel.findOneAndDelete({ _id: sessionId, userId });
  if (!session) throw createError('Session not found.', 404);
  return session;
}

// ─── Notifications ────────────────────────────────────────────────────────────

export async function getUserNotifications(userId: Types.ObjectId) {
  return NotificationModel.find({ userId })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
}

export async function markNotificationRead(userId: Types.ObjectId, notificationId: string) {
  const notif = await NotificationModel.findOneAndUpdate(
    { _id: notificationId, userId },
    { $set: { read: true } },
    { new: true }
  );
  if (!notif) throw createError('Notification not found.', 404);
  return notif;
}

export async function markAllNotificationsRead(userId: Types.ObjectId) {
  await NotificationModel.updateMany({ userId, read: false }, { $set: { read: true } });
}
