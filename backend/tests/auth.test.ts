import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { requireAuth, requireRole } from '../middleware/auth.js';

const TEST_SECRET = 'test-jwt-secret-for-vitest';

function makeReq(headers: Record<string, string> = {}, user?: unknown): Request {
  return { headers, user } as unknown as Request;
}

describe('requireAuth middleware', () => {
  beforeEach(() => {
    process.env.JWT_SECRET = TEST_SECRET;
  });

  it('passes for a valid learner token and attaches req.user', async () => {
    const token = jwt.sign(
      { sub: 'mongo-uid-1', email: 'learner@example.com', role: 'learner' },
      TEST_SECRET
    );
    const req = makeReq({ authorization: `Bearer ${token}` });
    const next = vi.fn();
    await requireAuth(req, {} as Response, next);
    expect(next).toHaveBeenCalledWith();
    expect(req.user).toEqual({
      sub: 'mongo-uid-1',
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
