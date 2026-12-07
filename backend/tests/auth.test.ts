import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { createError } from '../middleware/errorHandler.js';

// Mock the Supabase client used by the auth middleware
vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    auth: {
      getUser: vi.fn(async (token: string) => {
        if (token === 'valid-learner-token') {
          return {
            data: {
              user: {
                id: 'supabase-uid-1',
                email: 'learner@example.com',
                app_metadata: { role: 'learner' },
                user_metadata: {},
              },
            },
            error: null,
          };
        }
        if (token === 'valid-admin-token') {
          return {
            data: {
              user: {
                id: 'supabase-uid-2',
                email: 'admin@example.com',
                app_metadata: { role: 'admin' },
                user_metadata: {},
              },
            },
            error: null,
          };
        }
        return { data: { user: null }, error: new Error('Invalid token') };
      }),
    },
  })),
}));

function makeReq(headers: Record<string, string> = {}, user?: unknown): Request {
  const req = { headers, user } as unknown as Request;
  return req;
}

describe('requireAuth middleware', () => {
  beforeEach(() => {
    process.env.SUPABASE_URL = 'https://test.supabase.co';
    process.env.SUPABASE_ANON_KEY = 'test-anon-key';
  });

  it('passes for a valid learner token and attaches req.user', async () => {
    const req = makeReq({ authorization: 'Bearer valid-learner-token' });
    const next = vi.fn();
    await requireAuth(req, {} as Response, next);
    expect(next).toHaveBeenCalledWith();
    expect(req.user).toEqual({
      sub: 'supabase-uid-1',
      email: 'learner@example.com',
      role: 'learner',
    });
  });

  it('calls next with 401 error when no Authorization header', async () => {
    const req = makeReq({});
    const next = vi.fn();
    await requireAuth(req, {} as Response, next);
    const err = next.mock.calls[0][0] as { statusCode: number };
    expect(err.statusCode).toBe(401);
  });

  it('calls next with 401 error for invalid token', async () => {
    const req = makeReq({ authorization: 'Bearer bad-token' });
    const next = vi.fn();
    await requireAuth(req, {} as Response, next);
    const err = next.mock.calls[0][0] as { statusCode: number };
    expect(err.statusCode).toBe(401);
  });

  it('calls next with 401 for malformed header (no Bearer prefix)', async () => {
    const req = makeReq({ authorization: 'valid-learner-token' });
    const next = vi.fn();
    await requireAuth(req, {} as Response, next);
    const err = next.mock.calls[0][0] as { statusCode: number };
    expect(err.statusCode).toBe(401);
  });
});

describe('requireRole middleware', () => {
  it('passes when user has matching role', () => {
    const req = makeReq({}, { sub: 'x', email: 'a@a.com', role: 'admin' });
    const next = vi.fn();
    requireRole('admin')(req, {} as Response, next);
    expect(next).toHaveBeenCalledWith();
  });

  it('calls next with 403 when user role does not match', () => {
    const req = makeReq({}, { sub: 'x', email: 'a@a.com', role: 'learner' });
    const next = vi.fn();
    requireRole('admin')(req, {} as Response, next);
    const err = next.mock.calls[0][0] as { statusCode: number };
    expect(err.statusCode).toBe(403);
  });

  it('calls next with 401 when no user is attached', () => {
    const req = makeReq({});
    const next = vi.fn();
    requireRole('admin')(req, {} as Response, next);
    const err = next.mock.calls[0][0] as { statusCode: number };
    expect(err.statusCode).toBe(401);
  });

  it('allows multiple roles', () => {
    const req = makeReq({}, { sub: 'x', email: 'a@a.com', role: 'learner' });
    const next = vi.fn();
    requireRole('learner', 'admin')(req, {} as Response, next);
    expect(next).toHaveBeenCalledWith();
  });
});
