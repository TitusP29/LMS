import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';

vi.mock('../config/db.js', () => ({
  connectMongoDB: vi.fn(),
  disconnectMongoDB: vi.fn(),
  checkMongoHealth: vi.fn(async () => ({
    connected: true,
    readyState: 1,
    databaseName: 'intergrid_lms_test',
  })),
}));

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    auth: {
      getUser: vi.fn(async (token: string) => {
        if (token === 'learner-token') {
          return {
            data: {
              user: {
                id: 'supa-learner-1',
                email: 'learner@intergrid.io',
                app_metadata: { role: 'learner' },
                user_metadata: {},
              },
            },
            error: null,
          };
        }
        if (token === 'admin-token') {
          return {
            data: {
              user: {
                id: 'supa-admin-1',
                email: 'admin@intergrid.io',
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

import { app } from '../server.js';

describe('Express API Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.SUPABASE_URL = 'https://test.supabase.co';
    process.env.SUPABASE_ANON_KEY = 'test-anon-key';
  });

  it('GET /api/health returns 200 and security headers from Helmet', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('ok');
    expect(res.body.database.connected).toBe(true);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('GET /api/unknown returns 404 JSON envelope', async () => {
    const res = await request(app).get('/api/unknown');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ success: false, error: 'Route not found.' });
  });

  it('GET /api/me rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/admin/analytics rejects learner role with 403', async () => {
    const res = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', 'Bearer learner-token');
    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/enrollments rejects invalid payload with 422', async () => {
    const res = await request(app)
      .post('/api/enrollments')
      .set('Authorization', 'Bearer learner-token')
      .send({ moduleId: '' });
    expect(res.status).toBe(422);
    expect(res.body.error).toBe('Validation failed.');
  });
});
