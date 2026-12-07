import { Types } from 'mongoose';
import { ChapterNoteModel } from '../models/ChapterNote.model.js';
import { UpsertNoteDto } from '../schemas/lms.schemas.js';

export async function getNotes(
  userId: Types.ObjectId,
  filters: { moduleId?: string; chapterId?: string }
) {
  const query: Record<string, unknown> = { userId };
  if (filters.moduleId) query.moduleId = new Types.ObjectId(filters.moduleId);
  if (filters.chapterId) query.chapterId = filters.chapterId;
  return ChapterNoteModel.find(query).lean();
}

export async function upsertNote(userId: Types.ObjectId, dto: UpsertNoteDto) {
  const now = new Date().toISOString();
  const note = await ChapterNoteModel.findOneAndUpdate(
    {
      userId,
      moduleId: new Types.ObjectId(dto.moduleId),
      chapterId: dto.chapterId,
    },
    {
      $set: { content: dto.content, updatedAtISO: now },
      $setOnInsert: { userId, moduleId: new Types.ObjectId(dto.moduleId), chapterId: dto.chapterId },
    },
    { upsert: true, new: true, runValidators: true }
  );
  return note;
}
