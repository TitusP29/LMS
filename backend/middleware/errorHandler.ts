import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export interface ApiError extends Error {
  statusCode?: number;
}

/**
 * Centralized Express error handler.
 * - Maps ZodError → 422 Unprocessable Entity
 * - Maps CORS errors → 403 Forbidden
 * - Hides internal details in production
 */
export function errorHandler(
  err: ApiError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const isProd = process.env.NODE_ENV === 'production';

  // Zod validation errors
  if (err instanceof ZodError) {
    res.status(422).json({
      success: false,
      error: 'Validation failed.',
      details: err.issues.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  // CORS block
  if (err.message?.startsWith('CORS:')) {
    res.status(403).json({ success: false, error: 'CORS policy violation.' });
    return;
  }

  const status = err.statusCode ?? 500;

  res.status(status).json({
    success: false,
    error: isProd && status >= 500 ? 'Internal server error.' : (err.message ?? 'Unknown error'),
  });
}

/** Helper to create typed HTTP errors */
export function createError(message: string, statusCode: number): ApiError {
  const err: ApiError = new Error(message);
  err.statusCode = statusCode;
  return err;
}
