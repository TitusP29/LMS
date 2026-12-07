import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { getNotes, upsertNote } from '../services/note.service.js';
import { getUserBySupabaseId } from '../services/user.service.js';
import { UpsertNoteDto } from '../schemas/lms.schemas.js';
import { createError } from '../middleware/errorHandler.js';

async function resolveUserId(supabaseId: string): Promise<Types.ObjectId> {
  const user = await getUserBySupabaseId(supabaseId);
  if (!user) throw createError('User profile not found.', 404);
  return user._id as Types.ObjectId;
}

export async function listNotes(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = await resolveUserId(req.user!.sub);
    const { moduleId, chapterId } = req.query as { moduleId?: string; chapterId?: string };
    const notes = await getNotes(userId, { moduleId, chapterId });
    res.json({ success: true, data: notes });
  } catch (err) {
    next(err);
  }
}

export async function saveNote(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = await resolveUserId(req.user!.sub);
    const dto = req.body as UpsertNoteDto;
    const note = await upsertNote(userId, dto);
    res.status(200).json({ success: true, data: note });
  } catch (err) {
    next(err);
  }
}
