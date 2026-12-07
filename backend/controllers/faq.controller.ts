import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import { submitQuestion, listFaqs, answerFaq } from '../services/faq.service.js';
import { getUserBySupabaseId } from '../services/user.service.js';
import { SubmitFaqDto, AnswerFaqDto, FaqQuerySchema } from '../schemas/lms.schemas.js';
import { createError } from '../middleware/errorHandler.js';

async function resolveUserId(supabaseId: string): Promise<{ id: Types.ObjectId; name: string }> {
  const user = await getUserBySupabaseId(supabaseId);
  if (!user) throw createError('User profile not found.', 404);
  return { id: user._id as Types.ObjectId, name: user.name };
}

export async function getFaqs(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const isAdmin = req.user?.role === 'admin';
    const query = FaqQuerySchema.parse(req.query);
    const result = await listFaqs(query, isAdmin);
    res.json({ success: true, data: result.faqs, total: result.total });
  } catch (err) {
    next(err);
  }
}

export async function postQuestion(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { id, name } = await resolveUserId(req.user!.sub);
    const dto = req.body as SubmitFaqDto;
    const faq = await submitQuestion(id, name, dto);
    res.status(201).json({ success: true, data: faq });
  } catch (err) {
    next(err);
  }
}

export async function patchFaqAnswer(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dto = req.body as AnswerFaqDto;
    const faq = await answerFaq(req.params.id, dto);
    res.json({ success: true, data: faq });
  } catch (err) {
    next(err);
  }
}
