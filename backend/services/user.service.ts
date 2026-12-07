import { Types } from 'mongoose';
import { UserModel, IUser } from '../models/User.model.js';
import { UpdateProfileDto } from '../schemas/lms.schemas.js';
import { createError } from '../middleware/errorHandler.js';

/**
 * Find or create a user record keyed by their Supabase user ID (externalId).
 */
export async function findOrCreateUser(params: {
  supabaseUserId: string;
  email: string;
  name?: string;
  role?: 'learner' | 'admin';
}): Promise<IUser> {
  const { supabaseUserId, email, name, role } = params;

  const existing = await UserModel.findOne({ externalId: supabaseUserId });
  if (existing) return existing;

  const created = await UserModel.create({
    externalId: supabaseUserId,
    email: email.toLowerCase().trim(),
    name: name ?? email.split('@')[0],
    role: role ?? 'learner',
    joinedAt: new Date().toISOString().slice(0, 10),
  });
  return created;
}

export async function getUserBySupabaseId(supabaseUserId: string): Promise<IUser | null> {
  return UserModel.findOne({ externalId: supabaseUserId }).lean();
}

export async function updateUserProfile(
  supabaseUserId: string,
  updates: UpdateProfileDto
): Promise<IUser> {
  const user = await UserModel.findOneAndUpdate(
    { externalId: supabaseUserId },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!user) throw createError('User profile not found.', 404);
  return user;
}

export async function getUserByObjectId(id: Types.ObjectId | string): Promise<IUser | null> {
  return UserModel.findById(id).lean();
}
