import { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';
import {
  enrollUser,
  getUserEnrollments,
  markChapterComplete,
  logStudyTime,
  setLastAccessedChapter,
  getUserCertificates,
  issueCertificateManually,
  listCertificateTemplates,
  createCertificateTemplate,
} from '../services/enrollment.service.js';
import { getUserBySupabaseId } from '../services/user.service.js';
import { createError } from '../middleware/errorHandler.js';
import {
  EnrollDto,
  IssueCertificateDto,
  CertificateTemplateDto,
} from '../schemas/lms.schemas.js';

async function resolveUserObjectId(supabaseId: string): Promise<Types.ObjectId> {
  const user = await getUserBySupabaseId(supabaseId);
  if (!user) throw createError('User profile not found. Please sign in again.', 404);
  return user._id as Types.ObjectId;
}

// ─── Enrollments ──────────────────────────────────────────────────────────────

export async function enroll(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = await resolveUserObjectId(req.user!.sub);
    const dto = req.body as EnrollDto;
    const enrollment = await enrollUser(userId, dto);
    res.status(201).json({ success: true, data: enrollment });
  } catch (err) {
    next(err);
  }
}

export async function listEnrollments(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = await resolveUserObjectId(req.user!.sub);
    const enrollments = await getUserEnrollments(userId);
    res.json({ success: true, data: enrollments });
  } catch (err) {
    next(err);
  }
}

export async function completeChapter(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = await resolveUserObjectId(req.user!.sub);
    const { chapterId } = req.body as { chapterId: string };
    const enrollment = await markChapterComplete(userId, req.params.id, chapterId);
    res.json({ success: true, data: enrollment });
  } catch (err) {
    next(err);
  }
}

export async function addStudyTime(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = await resolveUserObjectId(req.user!.sub);
    const { minutes } = req.body as { minutes: number };
    const enrollment = await logStudyTime(userId, req.params.id, minutes);
    res.json({ success: true, data: enrollment });
  } catch (err) {
    next(err);
  }
}

export async function updateLastChapter(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = await resolveUserObjectId(req.user!.sub);
    const { chapterId } = req.body as { chapterId: string };
    const enrollment = await setLastAccessedChapter(userId, req.params.id, chapterId);
    res.json({ success: true, data: enrollment });
  } catch (err) {
    next(err);
  }
}

// ─── Certificates ──────────────────────────────────────────────────────────────

export async function listCertificates(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = await resolveUserObjectId(req.user!.sub);
    const certs = await getUserCertificates(userId);
    res.json({ success: true, data: certs });
  } catch (err) {
    next(err);
  }
}

export async function issueCertificate(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const issuerUser = await getUserBySupabaseId(req.user!.sub);
    if (!issuerUser) throw createError('Issuer profile not found.', 404);
    const dto = req.body as IssueCertificateDto;
    const cert = await issueCertificateManually(dto, issuerUser.name);
    res.status(201).json({ success: true, data: cert });
  } catch (err) {
    next(err);
  }
}

export async function getCertificateTemplates(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const templates = await listCertificateTemplates();
    res.json({ success: true, data: templates });
  } catch (err) {
    next(err);
  }
}

export async function addCertificateTemplate(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dto = req.body as CertificateTemplateDto;
    const tpl = await createCertificateTemplate(dto);
    res.status(201).json({ success: true, data: tpl });
  } catch (err) {
    next(err);
  }
}
