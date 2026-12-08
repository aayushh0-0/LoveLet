import type { Request, Response } from 'express';
import { getEnv, type AppEnv } from '../config/env.js';
import { getHealthStatus } from '../services/healthService.js';
import { sendSuccess } from '../utils/response.js';

export function handleGetHealth(
  req: Request,
  res: Response,
  env: AppEnv = getEnv()
): void {
  const status = getHealthStatus(env);
  sendSuccess(res, status, 200, req.requestId);
}
