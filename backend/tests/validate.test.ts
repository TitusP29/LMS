import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { validate } from '../middleware/validate.js';
import { z } from 'zod';

function makeReq(body = {}, params = {}, query = {}): Request {
  return { body, params, query } as unknown as Request;
}

function makeRes(): Response {
  return {} as Response;
}

describe('validate middleware', () => {
  it('passes body validation and calls next with no error', () => {
    const schema = z.object({ name: z.string() });
    const mw = validate(schema, 'body');
    const req = makeReq({ name: 'Alice' });
    const next = vi.fn();
    mw(req, makeRes(), next);
    expect(next).toHaveBeenCalledWith();
    expect(req.body).toEqual({ name: 'Alice' });
  });

  it('passes error to next() on body validation failure', () => {
    const schema = z.object({ name: z.string() });
    const mw = validate(schema, 'body');
    const req = makeReq({ name: 123 });
    const next = vi.fn();
    mw(req, makeRes(), next);
    const calledWith = next.mock.calls[0][0];
    expect(calledWith).toBeInstanceOf(Error);
  });

  it('validates query params', () => {
    const schema = z.object({ page: z.coerce.number().min(1) });
    const mw = validate(schema, 'query');
    const req = makeReq({}, {}, { page: '2' });
    const next = vi.fn();
    mw(req, makeRes(), next);
    expect(next).toHaveBeenCalledWith();
    expect((req.query as Record<string, unknown>).page).toBe(2);
  });

  it('validates route params', () => {
    const schema = z.object({ id: z.string().min(1) });
    const mw = validate(schema, 'params');
    const req = makeReq({}, { id: 'abc123' });
    const next = vi.fn();
    mw(req, makeRes(), next);
    expect(next).toHaveBeenCalledWith();
  });
});
