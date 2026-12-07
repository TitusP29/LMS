import { Types } from 'mongoose';
import { FaqModel } from '../models/Faq.model.js';
import { SubmitFaqDto, AnswerFaqDto, FaqQuerySchema } from '../schemas/lms.schemas.js';
import { createError } from '../middleware/errorHandler.js';
import { z } from 'zod';

type FaqQueryDto = z.infer<typeof FaqQuerySchema>;

export async function submitQuestion(
  userId: Types.ObjectId,
  authorName: string,
  dto: SubmitFaqDto
) {
  const faq = await FaqModel.create({
    question: dto.question,
    answer: '',
    authorName,
    authorId: userId,
    moduleTitle: dto.moduleTitle ?? 'General Support',
    status: 'Pending',
    createdAtDate: new Date().toISOString().slice(0, 10),
  });
  return faq;
}

export async function listFaqs(query: FaqQueryDto, isAdmin = false) {
  const filter: Record<string, unknown> = {};

  if (!isAdmin) {
    filter.status = 'Published';
  } else if (query.status) {
    filter.status = query.status;
  }

  const skip = (query.page - 1) * query.limit;

  const [faqs, total] = await Promise.all([
    FaqModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    FaqModel.countDocuments(filter),
  ]);

  return { faqs, total };
}

export async function answerFaq(faqId: string, dto: AnswerFaqDto) {
  const faq = await FaqModel.findByIdAndUpdate(
    faqId,
    {
      $set: {
        answer: dto.answer,
        status: dto.publish ? 'Published' : 'Pending',
        answeredAt: new Date().toISOString(),
      },
    },
    { new: true, runValidators: true }
  );
  if (!faq) throw createError('FAQ not found.', 404);
  return faq;
}
