import type { Response } from 'express';
import type { ApiErrorResponse, ApiSuccessResponse } from '@letters/shared';

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
  requestId?: string
): Response<ApiSuccessResponse<T>> {
  return res.status(statusCode).json({
    success: true,
    data,
    ...(requestId ? { requestId } : {}),
  });
}

export function sendError(
  res: Response,
  statusCode: number,
  code: string,
  message: string,
  details?: unknown,
  requestId?: string
): Response<ApiErrorResponse> {
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
    ...(requestId ? { requestId } : {}),
  });
}
