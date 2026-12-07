import type { NextFunction, Request, Response } from 'express';
import { verifySupabaseAccessToken } from '../services/authService.js';
import type { AuthenticatedUser } from '../types/express.js';
import { UnauthorizedError } from '../utils/errors.js';

export type AccessTokenVerifier = (token: string) => Promise<AuthenticatedUser>;

export function extractBearerToken(authorizationHeader: string | undefined): string | null {
  if (!authorizationHeader) return null;
  const parts = authorizationHeader.trim().split(/\s+/);
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer' || !parts[1]) {
    return null;
  }
  return parts[1];
}

export function createRequireAuth(verifyToken: AccessTokenVerifier = verifySupabaseAccessToken) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const token = extractBearerToken(req.header('authorization'));
      if (!token) {
        next(new UnauthorizedError('Missing or malformed Bearer authorization header'));
        return;
      }

      const authenticatedUser = await verifyToken(token);
      req.auth = authenticatedUser;
      next();
    } catch (error) {
      next(error);
    }
  };
}

export const requireAuth = createRequireAuth();
