import type { Request, Response } from 'express';
import { getHealthStatus } from '../services/healthService.js';
import { sendSuccess } from '../utils/response.js';

export function handleGetHealth(req: Request, res: Response): void {
  const status = getHealthStatus();
  sendSuccess(res, status, 200, req.requestId);
}
