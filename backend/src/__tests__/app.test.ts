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
    expect(env.FRONTEND_URL).toBe('http://localhost:5173');
    expect(env.SUPABASE_URL).toBeUndefined();
  });

  it('parses the configured frontend origin and valid Supabase config', () => {
    const env = parseEnv({
      NODE_ENV: 'production',
      PORT: '8080',
      FRONTEND_URL: 'https://letters.example/',
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_ANON_KEY: 'anon-key-placeholder',
    });

    expect(env.PORT).toBe(8080);
    expect(env.FRONTEND_URL).toBe('https://letters.example');
    expect(env.SUPABASE_URL).toBe('https://example.supabase.co');
    expect(env.SUPABASE_PUBLISHABLE_KEY).toBe('anon-key-placeholder');
    expect(env.SUPABASE_ANON_KEY).toBeUndefined();
  });

  it('accepts current publishable and server secret key formats', () => {
    const env = parseEnv({
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_example',
      SUPABASE_SECRET_KEY: 'sb_secret_example',
    });

    expect(env.SUPABASE_PUBLISHABLE_KEY).toBe('sb_publishable_example');
    expect(env.SUPABASE_SECRET_KEY).toBe('sb_secret_example');
    expect(env.SUPABASE_SERVICE_ROLE_KEY).toBeUndefined();
  });

  it('rejects invalid URL, invalid PORT, and partial Supabase configuration', () => {
    expect(() => parseEnv({ PORT: '99999' })).toThrow(/Invalid environment configuration/);
    expect(() => parseEnv({ FRONTEND_URL: 'not-a-url' })).toThrow(/FRONTEND_URL/);
    expect(() => parseEnv({ FRONTEND_URL: 'https://letters.example/path' })).toThrow(
      /HTTP\(S\) origin/
    );
    expect(() => parseEnv({ SUPABASE_URL: 'not-a-url', SUPABASE_ANON_KEY: 'abc' })).toThrow(
      /SUPABASE_URL/
    );
    expect(() => parseEnv({ SUPABASE_URL: 'https://example.supabase.co' })).toThrow(
      /SUPABASE_PUBLISHABLE_KEY/
    );
    expect(() =>
      parseEnv({
        SUPABASE_URL: 'https://example.supabase.co',
        SUPABASE_PUBLISHABLE_KEY: 'not-a-publishable-key',
      })
    ).toThrow(/sb_publishable_/);
    expect(() =>
      parseEnv({
        SUPABASE_URL: 'https://example.supabase.co',
        SUPABASE_SECRET_KEY: 'not-a-secret-key',
      })
    ).toThrow(/sb_secret_/);
    expect(() =>
      parseEnv({
        SUPABASE_URL: 'https://supabase.com/dashboard/project/example',
        SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_example',
      })
    ).toThrow(/project API origin/);
  });
});

describe('Backend API Foundation & Middleware', () => {
  const testEnv = parseEnv({
    NODE_ENV: 'test',
    PORT: '3000',
    FRONTEND_URL: 'http://localhost:5173',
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
      FRONTEND_URL: 'http://localhost:5173',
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

  it('allows the configured frontend origin and CORS_ALLOWED_ORIGINS entries', async () => {
    const app = createApp({
      env: parseEnv({
        NODE_ENV: 'test',
        FRONTEND_URL: 'https://letters.example',
        CORS_ALLOWED_ORIGINS: 'https://www.letters.example, https://preview.letters.pages.dev/',
      }),
    });
    const resPrimary = await request(app)
      .get('/api/health')
      .set('Origin', 'https://letters.example');

    expect(resPrimary.status).toBe(200);
    expect(resPrimary.headers['access-control-allow-origin']).toBe('https://letters.example');

    const resExtra = await request(app)
      .get('/api/health')
      .set('Origin', 'https://preview.letters.pages.dev');

    expect(resExtra.status).toBe(200);
    expect(resExtra.headers['access-control-allow-origin']).toBe(
      'https://preview.letters.pages.dev'
    );
  });

  it('defaults FRONTEND_URL to the deployed Cloudflare Pages origin in production and allows CORS for public endpoints', async () => {
    const prodEnvDefault = parseEnv({ NODE_ENV: 'production' });
    expect(prodEnvDefault.FRONTEND_URL).toBe('https://aesthetic-letters.pages.dev');

    // Even if FRONTEND_URL was still set to localhost in Render env, production permits https://aesthetic-letters.pages.dev
    // while continuing to reject unknown origins.
    const app = createApp({
      env: parseEnv({
        NODE_ENV: 'production',
        FRONTEND_URL: 'http://localhost:5173',
      }),
      apiDeps: {
        letters: {
          letterService: {
            listLetters: async () => [],
            getLetter: async () => {
              throw new Error('Not used');
            },
            createLetter: async () => {
              throw new Error('Not used');
            },
            updateLetter: async () => {
              throw new Error('Not used');
            },
            deleteLetter: async () => {
              throw new Error('Not used');
            },
            publishLetter: async () => {
              throw new Error('Not used');
            },
            unpublishLetter: async () => {
              throw new Error('Not used');
            },
            getPublicLetterByToken: async () => ({
              title: 'Production CORS Keepsake',
              recipientName: 'Elena',
              templateType: 'birthday',
              envelopeConfig: {
                envelopeColor: '#76242B',
                waxSealColor: '#76242B',
                waxSealType: 'flower',
              },
              environmentalEffect: 'both',
              musicUrl: null,
              closingSignature: 'With love',
              pages: [],
              publishedAt: '2026-12-08T12:00:00.000Z',
            }),
          },
        },
      },
    });

    const pagesRes = await request(app)
      .get('/api/health')
      .set('Origin', 'https://aesthetic-letters.pages.dev');
    expect(pagesRes.status).toBe(200);
    expect(pagesRes.headers['access-control-allow-origin']).toBe(
      'https://aesthetic-letters.pages.dev'
    );

    const publicToken = 'PublicCorsTestToken_1234567890_abcdefghijklm';
    const publicRes = await request(app)
      .get(`/api/public/letters/${publicToken}`)
      .set('Origin', 'https://aesthetic-letters.pages.dev');
    expect(publicRes.status).toBe(200);
    expect(publicRes.body.data.letter.title).toBe('Production CORS Keepsake');
    expect(publicRes.headers['access-control-allow-origin']).toBe(
      'https://aesthetic-letters.pages.dev'
    );

    const evilRes = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil.example.com');
    expect(evilRes.status).toBe(403);
    expect(evilRes.body.error.code).toBe('CORS_FORBIDDEN');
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

  it('returns 503 instead of misclassifying Supabase verification outages as invalid tokens', async () => {
    const app = createApp({
      env: testEnv,
      apiDeps: {
        auth: {
          verifyToken: async () => {
            throw new ServiceUnavailableError('Unable to verify authentication token');
          },
        },
      },
    });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer token-during-outage');
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('SERVICE_UNAVAILABLE');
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
