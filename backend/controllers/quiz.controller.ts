import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { submitQuiz, getQuizAttempts } from '../services/quiz.service.js';
import { getUserBySupabaseId } from '../services/user.service.js';
import { SubmitQuizDto } from '../schemas/lms.schemas.js';
import { createError } from '../middleware/errorHandler.js';

async function resolveUserId(supabaseId: string): Promise<Types.ObjectId> {
  const user = await getUserBySupabaseId(supabaseId);
  if (!user) throw createError('User profile not found.', 404);
  return user._id as Types.ObjectId;
}

export async function postQuizAttempt(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = await resolveUserId(req.user!.sub);
    const dto = req.body as SubmitQuizDto;
    const result = await submitQuiz(userId, req.params.id, dto);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function listQuizAttempts(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = await resolveUserId(req.user!.sub);
    const attempts = await getQuizAttempts(userId, req.params.id);
    res.json({ success: true, data: attempts });
  } catch (err) {
    next(err);
  }
}
