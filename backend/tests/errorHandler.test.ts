import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { ZodError, z } from 'zod';
import { errorHandler, createError } from '../middleware/errorHandler.js';

function makeRes() {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  } as unknown as Response;
  return res;
}

const next: NextFunction = vi.fn();

describe('errorHandler middleware', () => {
  beforeEach(() => vi.clearAllMocks());

  it('returns 404 for custom ApiError with statusCode 404', () => {
    const res = makeRes();
    const err = createError('Not found', 404);
    errorHandler(err, {} as Request, res, next);
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ success: false, error: 'Not found' });
  });

  it('returns 422 for ZodError', () => {
    const res = makeRes();
    let zodErr: ZodError | undefined;
    try {
      z.object({ name: z.string() }).parse({ name: 123 });
    } catch (e) {
      zodErr = e as ZodError;
    }
    errorHandler(zodErr!, {} as Request, res, next);
    expect(res.status).toHaveBeenCalledWith(422);
    const body = (res.json as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(body.success).toBe(false);
    expect(body.error).toBe('Validation failed.');
    expect(Array.isArray(body.details)).toBe(true);
  });

  it('returns 403 for CORS errors', () => {
    const res = makeRes();
    const err = new Error('CORS: origin not allowed');
    errorHandler(err, {} as Request, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
  });

  it('defaults to 500 for unknown errors', () => {
    const res = makeRes();
    const err = new Error('Something broke');
    errorHandler(err, {} as Request, res, next);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});

describe('createError', () => {
  it('creates an error with correct statusCode', () => {
    const err = createError('Unauthorized', 401);
    expect(err.message).toBe('Unauthorized');
    expect(err.statusCode).toBe(401);
  });
});
