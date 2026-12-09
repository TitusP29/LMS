import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { createError } from './errorHandler.js';

export interface AuthenticatedUser {
  sub: string;      // User externalId / MongoDB user identifier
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

export function getJwtSecret(): string | null {
  const secret = process.env.JWT_SECRET ?? '';
  if (!secret || secret === 'your-jwt-secret-change-in-production') {
    return null;
  }
  return secret;
}

/**
 * requireAuth — Verifies the Bearer JWT signed with JWT_SECRET.
 * Attaches `req.user` with { sub, email, role } on success.
 * Returns 401 if the token is missing, invalid, or expired.
 */
export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(createError('Missing or malformed Authorization header.', 401));
    return;
  }

  const token = authHeader.slice(7);
  const jwtSecret = getJwtSecret();
  if (!jwtSecret) {
    next(createError('JWT authentication is not configured on the server.', 503));
    return;
  }

  try {
    const decoded = jwt.verify(token, jwtSecret) as jwt.JwtPayload;
    if (!decoded || typeof decoded.sub !== 'string' || typeof decoded.email !== 'string') {
      next(createError('Invalid or expired access token.', 401));
      return;
    }

    const role: 'learner' | 'admin' = decoded.role === 'admin' ? 'admin' : 'learner';

    req.user = {
      sub: decoded.sub,
      email: decoded.email,
      role,
    };

    next();
  } catch {
    next(createError('Invalid or expired access token.', 401));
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
