import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import { UserModel, IUser } from '../models/User.model.js';
import { UpdateProfileDto } from '../schemas/lms.schemas.js';
import { createError } from '../middleware/errorHandler.js';
import { getJwtSecret } from '../middleware/auth.js';

function signAccessToken(user: IUser): string {
  const secret = getJwtSecret();
  if (!secret) {
    throw createError('JWT authentication is not configured on the server.', 503);
  }
  const sub = user.externalId || user._id.toString();
  return jwt.sign(
    {
      sub,
      email: user.email,
      role: user.role,
    },
    secret,
    { expiresIn: '7d' }
  );
}

/**
 * Registers a new learner account in MongoDB with a bcrypt-hashed password.
 */
export async function registerUser(params: {
  name: string;
  email: string;
  password: string;
}): Promise<{ token: string; user: IUser }> {
  const email = params.email.toLowerCase().trim();
  const existing = await UserModel.findOne({ email });
  if (existing) {
    throw createError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(params.password, 12);
  const objectId = new Types.ObjectId();

  const created = await UserModel.create({
    _id: objectId,
    externalId: objectId.toString(),
    email,
    passwordHash,
    name: params.name.trim(),
    role: 'learner',
    joinedAt: new Date().toISOString().slice(0, 10),
  });

  const token = signAccessToken(created);
  const safeUser = await UserModel.findById(created._id).lean();
  return { token, user: (safeUser ?? created) as IUser };
}

/**
 * Authenticates a user against MongoDB passwordHash and returns a signed JWT.
 */
export async function authenticateUser(params: {
  email: string;
  password: string;
}): Promise<{ token: string; user: IUser }> {
  const email = params.email.toLowerCase().trim();
  const user = await UserModel.findOne({ email }).select('+passwordHash');
  if (!user || !user.passwordHash) {
    throw createError('Invalid email or password.', 401);
  }

  const valid = await bcrypt.compare(params.password, user.passwordHash);
  if (!valid) {
    throw createError('Invalid email or password.', 401);
  }

  if (!user.externalId) {
    user.externalId = user._id.toString();
    await user.save();
  }

  const token = signAccessToken(user);
  const safeUser = await UserModel.findById(user._id).lean();
  return { token, user: (safeUser ?? user) as IUser };
}

/**
 * Find or create a user record keyed by their externalId (JWT `sub`).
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

export async function getUserBySupabaseId(externalId: string): Promise<IUser | null> {
  return UserModel.findOne({ externalId }).lean();
}

export async function updateUserProfile(
  externalId: string,
  updates: UpdateProfileDto
): Promise<IUser> {
  const user = await UserModel.findOneAndUpdate(
    { externalId },
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!user) throw createError('User profile not found.', 404);
  return user;
}

export async function getUserByObjectId(id: Types.ObjectId | string): Promise<IUser | null> {
  return UserModel.findById(id).lean();
}
