import { Request, Response, NextFunction } from 'express';
import { findOrCreateUser, getUserBySupabaseId, updateUserProfile } from '../services/user.service.js';
import { UpdateProfileDto } from '../schemas/lms.schemas.js';

export async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = req.user!;
    // Auto-sync: create a user record if first login
    const profile = await findOrCreateUser({
      supabaseUserId: user.sub,
      email: user.email,
      role: user.role,
    });
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
}

export async function updateMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const updates = req.body as UpdateProfileDto;
    const updated = await updateUserProfile(req.user!.sub, updates);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}
