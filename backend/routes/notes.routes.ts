import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { UpsertNoteSchema, NoteQuerySchema } from '../schemas/lms.schemas.js';
import { listNotes, saveNote } from '../controllers/note.controller.js';
import { mutationLimiter } from '../middleware/rateLimiters.js';

export const notesRouter = Router();
notesRouter.use(requireAuth);

notesRouter.get('/', validate(NoteQuerySchema, 'query'), listNotes);
notesRouter.put('/', mutationLimiter, validate(UpsertNoteSchema), saveNote);
