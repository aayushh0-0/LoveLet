import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { getEnv, type AppEnv } from '../config/env.js';
import { AppError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';
import { sendError } from '../utils/response.js';

export function createErrorHandler(envOverride?: AppEnv) {
  return (err: unknown, req: Request, res: Response, _next: NextFunction): void => {
    const requestId = req.requestId;

    if (err instanceof AppError) {
      if (err.statusCode >= 500) {
        logger.error('operational_server_error', {
          requestId,
          code: err.code,
          message: err.message,
        });
      }
      sendError(res, err.statusCode, err.code, err.message, err.details, requestId);
      return;
    }

    if (err instanceof ZodError) {
      sendError(res, 400, 'VALIDATION_ERROR', 'Validation failed', err.issues, requestId);
      return;
    }

    if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
      sendError(res, 400, 'INVALID_JSON', 'Malformed JSON request body', undefined, requestId);
      return;
    }

    if (err instanceof Error && err.message.startsWith('CORS origin not allowed')) {
      sendError(res, 403, 'CORS_FORBIDDEN', 'Origin is not permitted by CORS policy', undefined, requestId);
      return;
    }

    const env = envOverride ?? getEnv();
    logger.error('unhandled_error', {
      requestId,
      errorName: err instanceof Error ? err.name : 'UnknownError',
      message: err instanceof Error ? err.message : 'Unexpected failure',
    });

    const message =
      env.NODE_ENV === 'production'
        ? 'Internal server error'
        : err instanceof Error
          ? err.message
          : 'Internal server error';

    sendError(res, 500, 'INTERNAL_SERVER_ERROR', message, undefined, requestId);
  };
}

export const errorHandlerMiddleware = createErrorHandler();
