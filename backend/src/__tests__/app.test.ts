import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { createApp } from '../app.js';
import { parseEnv, resetEnvCacheForTests } from '../config/env.js';
import { validateRequest } from '../middleware/validate.js';
import { ServiceUnavailableError, UnauthorizedError } from '../utils/errors.js';

describe('Backend Environment Configuration', () => {
  beforeEach(() => {
    resetEnvCacheForTests();
  });

  it('parses defaults cleanly without requiring Supabase credentials at boot', () => {
    const env = parseEnv({});
    expect(env.NODE_ENV).toBe('development');
    expect(env.PORT).toBe(3000);
    expect(env.CORS_ORIGINS).toEqual(['http://localhost:5173']);
    expect(env.SUPABASE_URL).toBeUndefined();
  });

  it('parses comma-separated CORS origins and valid Supabase config', () => {
    const env = parseEnv({
      NODE_ENV: 'production',
      PORT: '8080',
      CORS_ORIGIN: 'https://letters.example, https://preview.letters.example',
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_ANON_KEY: 'anon-key-placeholder',
    });

    expect(env.PORT).toBe(8080);
    expect(env.CORS_ORIGINS).toEqual([
      'https://letters.example',
      'https://preview.letters.example',
    ]);
    expect(env.SUPABASE_URL).toBe('https://example.supabase.co');
  });

  it('rejects invalid URL, invalid PORT, and partial Supabase configuration', () => {
    expect(() => parseEnv({ PORT: '99999' })).toThrow(/Invalid environment configuration/);
    expect(() => parseEnv({ SUPABASE_URL: 'not-a-url', SUPABASE_ANON_KEY: 'abc' })).toThrow(
      /SUPABASE_URL/
    );
    expect(() => parseEnv({ SUPABASE_URL: 'https://example.supabase.co' })).toThrow(
      /SUPABASE_ANON_KEY/
    );
  });
});

describe('Backend API Foundation & Middleware', () => {
  const testEnv = parseEnv({
    NODE_ENV: 'test',
    PORT: '3000',
    CORS_ORIGIN: 'http://localhost:5173',
  });

  it('GET /api/health returns 200 with service status and no secrets', async () => {
    const app = createApp({ env: testEnv });
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-request-id']).toBeTruthy();
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.service).toBe('aesthetic-letters-api');
    expect(res.body.data.database).toBe('unconfigured');
    expect(JSON.stringify(res.body)).not.toContain('SERVICE_ROLE');
  });

  it('returns structured 404 for unknown routes', async () => {
    const app = createApp({ env: testEnv });
    const res = await request(app).get('/api/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('validates requests with Zod and rejects malformed JSON', async () => {
    const app = createApp({
      env: testEnv,
      extraRoutes: (instance) => {
        instance.post(
          '/api/test-validate',
          validateRequest({
            body: z.object({
              title: z.string().min(2),
            }),
          }),
          (req, res) => {
            res.status(200).json({ success: true, data: req.body });
          }
        );
      },
    });

    const invalidPayload = await request(app)
      .post('/api/test-validate')
      .send({ title: '' });
    expect(invalidPayload.status).toBe(400);
    expect(invalidPayload.body.error.code).toBe('BAD_REQUEST');

    const malformedJson = await request(app)
      .post('/api/test-validate')
      .set('Content-Type', 'application/json')
      .send('{"title":');
    expect(malformedJson.status).toBe(400);
    expect(malformedJson.body.error.code).toBe('INVALID_JSON');

    const validPayload = await request(app)
      .post('/api/test-validate')
      .send({ title: 'Birthday Letter' });
    expect(validPayload.status).toBe(200);
    expect(validPayload.body.data.title).toBe('Birthday Letter');
  });

  it('handles unexpected internal errors safely without leaking internals in production', async () => {
    const prodEnv = parseEnv({
      NODE_ENV: 'production',
      CORS_ORIGIN: 'http://localhost:5173',
    });
    const app = createApp({
      env: prodEnv,
      extraRoutes: (instance) => {
        instance.get('/api/test-boom', () => {
          throw new Error('sensitive internal stack detail');
        });
      },
    });

    const res = await request(app).get('/api/test-boom');
    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('INTERNAL_SERVER_ERROR');
    expect(res.body.error.message).toBe('Internal server error');
  });

  it('enforces CORS allowlist for disallowed origins', async () => {
    const app = createApp({ env: testEnv });
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil.example.com');

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('CORS_FORBIDDEN');
  });
});

describe('Authentication Middleware (/api/auth/me)', () => {
  const testEnv = parseEnv({ NODE_ENV: 'test' });

  it('rejects missing or malformed Authorization headers with 401', async () => {
    const app = createApp({ env: testEnv });

    const missing = await request(app)
      .get('/api/auth/me')
      .set('x-user-id', 'spoofed-user-id');
    expect(missing.status).toBe(401);
    expect(missing.body.error.code).toBe('UNAUTHORIZED');

    const basicAuth = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Basic abc123');
    expect(basicAuth.status).toBe(401);
  });

  it('returns 503 when Supabase auth credentials are not configured', async () => {
    const app = createApp({
      env: testEnv,
      apiDeps: {
        auth: {
          verifyToken: async () => {
            throw new ServiceUnavailableError('Authentication service is not configured yet');
          },
        },
      },
    });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer some-jwt-token');
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('SERVICE_UNAVAILABLE');
  });

  it('rejects invalid or expired tokens with 401', async () => {
    const app = createApp({
      env: testEnv,
      apiDeps: {
        auth: {
          verifyToken: async () => {
            throw new UnauthorizedError('Invalid or expired authentication token');
          },
        },
      },
    });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer expired-token');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns authenticated user profile from verified JWT and ignores spoofed headers', async () => {
    const verifyToken = vi.fn(async (token: string) => ({
      id: 'user-uuid-123',
      email: 'elena@example.com',
      fullName: 'Elena Vance',
      avatarUrl: null,
      accessToken: token,
    }));

    const resolveProfile = vi.fn(async (authUser) => ({
      id: authUser.id,
      email: authUser.email,
      fullName: authUser.fullName,
      avatarUrl: authUser.avatarUrl,
      createdAt: '2026-12-07T00:00:00.000Z',
      updatedAt: '2026-12-07T00:00:00.000Z',
    }));

    const app = createApp({
      env: testEnv,
      apiDeps: {
        auth: { verifyToken, resolveProfile },
      },
    });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer valid-supabase-jwt')
      .set('x-user-id', 'attacker-id');

    expect(res.status).toBe(200);
    expect(verifyToken).toHaveBeenCalledWith('valid-supabase-jwt');
    expect(res.body.data.user.id).toBe('user-uuid-123');
    expect(res.body.data.user.email).toBe('elena@example.com');
  });
});
