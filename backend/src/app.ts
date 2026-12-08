import cors from 'cors';
import express, { type Express, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { getEnv, PRODUCTION_FRONTEND_ORIGIN, type AppEnv } from './config/env.js';
import { createErrorHandler } from './middleware/errorHandler.js';
import { notFoundMiddleware } from './middleware/notFound.js';
import { requestIdMiddleware } from './middleware/requestId.js';
import { requestLoggerMiddleware } from './middleware/requestLogger.js';
import { createApiRouter, type ApiRouterDeps } from './routes/index.js';

export interface CreateAppOptions {
  env?: AppEnv;
  apiDeps?: ApiRouterDeps;
  extraRoutes?: (app: Express) => void;
  rateLimitMax?: {
    api?: number;
    publicLetters?: number;
  };
}

function sendRateLimitResponse(req: Request, res: Response) {
  const retryAfter = res.getHeader('Retry-After');
  if (!retryAfter) {
    res.setHeader('Retry-After', '60');
  }
  res.status(429).json({
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests, please try again shortly.',
    },
    ...(req.requestId ? { requestId: req.requestId } : {}),
  });
}

export function createApp(options: CreateAppOptions = {}): Express {
  const env = options.env ?? getEnv();
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(requestIdMiddleware);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  const allowedOrigins = new Set<string>([
    env.FRONTEND_URL,
    ...(env.CORS_ALLOWED_ORIGINS ?? []),
    ...(env.NODE_ENV === 'production' ? [PRODUCTION_FRONTEND_ORIGIN] : []),
  ]);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (allowedOrigins.has(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error(`CORS origin not allowed: ${origin}`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
      exposedHeaders: ['Retry-After', 'RateLimit-Limit', 'RateLimit-Remaining', 'RateLimit-Reset'],
    })
  );

  // Dedicated limiter for unauthenticated recipient viewing so editor autosaves
  // and recipient link opens do not starve one another.
  app.use(
    '/api/public/letters',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: options.rateLimitMax?.publicLetters ?? (env.NODE_ENV === 'test' ? 1000 : 180),
      standardHeaders: true,
      legacyHeaders: true,
      handler: sendRateLimitResponse,
    })
  );

  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: options.rateLimitMax?.api ?? (env.NODE_ENV === 'test' ? 1000 : 300),
      standardHeaders: true,
      legacyHeaders: true,
      skip: (req) => req.path.startsWith('/public/letters') || req.path === '/health',
      handler: sendRateLimitResponse,
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use(requestLoggerMiddleware);

  app.use('/api', createApiRouter({ ...options.apiDeps, env }));

  if (options.extraRoutes) {
    options.extraRoutes(app);
  }

  app.use(notFoundMiddleware);
  app.use(createErrorHandler(env));

  return app;
}
