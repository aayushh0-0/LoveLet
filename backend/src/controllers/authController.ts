import type { NextFunction, Request, Response } from 'express';
import type { UserProfile } from '@letters/shared';
import { getAuthenticatedProfile } from '../services/authService.js';
import type { AuthenticatedUser } from '../types/express.js';
import { UnauthorizedError } from '../utils/errors.js';
import { sendSuccess } from '../utils/response.js';

export type ProfileResolver = (authUser: AuthenticatedUser) => Promise<UserProfile>;

export function createAuthController(resolveProfile: ProfileResolver = getAuthenticatedProfile) {
  return {
    getMe: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.auth) {
          next(new UnauthorizedError('Authentication required'));
          return;
        }
        const user = await resolveProfile(req.auth);
        sendSuccess(res, { user }, 200, req.requestId);
      } catch (error) {
        next(error);
      }
    },
  };
}
