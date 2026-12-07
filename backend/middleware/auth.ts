import { Request, Response, NextFunction } from 'express';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { createError } from './errorHandler.js';

export interface AuthenticatedUser {
  sub: string;      // Supabase user ID
  email: string;
  role: 'learner' | 'admin';
}

// Augment Express Request
declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

let supabaseClient: SupabaseClient | null = null;

function getSupabaseClient(): SupabaseClient | null {
  if (supabaseClient) return supabaseClient;

  const supabaseUrl = process.env.SUPABASE_URL ?? '';
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY ?? '';

  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('<your-project-ref>')) {
    return null;
  }

  supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false },
  });
  return supabaseClient;
}

/**
 * requireAuth — Verifies the Supabase JWT from `Authorization: Bearer <token>`.
 * Attaches `req.user` with { sub, email, role } on success.
 * Returns 401 if the token is missing, invalid, or expired.
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(createError('Missing or malformed Authorization header.', 401));
    return;
  }

  const token = authHeader.slice(7);

  try {
    const supabase = getSupabaseClient();
    if (!supabase) {
      next(createError('Supabase Auth is not configured on the server.', 503));
      return;
    }

    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      next(createError('Invalid or expired access token.', 401));
      return;
    }

    const supabaseUser = data.user;
    // Role is stored in Supabase user_metadata or app_metadata
    const role: 'learner' | 'admin' =
      (supabaseUser.app_metadata?.role as 'learner' | 'admin') ||
      (supabaseUser.user_metadata?.role as 'learner' | 'admin') ||
      'learner';

    req.user = {
      sub: supabaseUser.id,
      email: supabaseUser.email ?? '',
      role,
    };

    next();
  } catch {
    next(createError('Authentication service unavailable.', 503));
  }
}

/**
 * requireRole — Checks that the authenticated user has the required role.
 * Must be used AFTER requireAuth.
 */
export function requireRole(...roles: Array<'learner' | 'admin'>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(createError('Not authenticated.', 401));
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(createError('Insufficient permissions.', 403));
      return;
    }
    next();
  };
}
