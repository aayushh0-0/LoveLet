import type { NextFunction, Request, Response } from 'express';
import type {
  CreateLetterInput,
  PublishLetterInput,
  UpdateLetterInput,
} from '@letters/shared';
import { supabaseLetterService, type LetterService } from '../services/letterService.js';
import { UnauthorizedError } from '../utils/errors.js';
import { sendSuccess } from '../utils/response.js';

function getParam(raw: string | string[] | undefined): string {
  return Array.isArray(raw) ? raw[0] ?? '' : raw ?? '';
}

export function createLetterController(letterService: LetterService = supabaseLetterService) {
  return {
    listLetters: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.auth) {
          next(new UnauthorizedError('Authentication required'));
          return;
        }
        const letters = await letterService.listLetters(req.auth);
        sendSuccess(res, { letters }, 200, req.requestId);
      } catch (error) {
        next(error);
      }
    },

    getLetter: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.auth) {
          next(new UnauthorizedError('Authentication required'));
          return;
        }
        const letter = await letterService.getLetter(req.auth, getParam(req.params.id));
        sendSuccess(res, { letter }, 200, req.requestId);
      } catch (error) {
        next(error);
      }
    },

    createLetter: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.auth) {
          next(new UnauthorizedError('Authentication required'));
          return;
        }
        const letter = await letterService.createLetter(req.auth, req.body as CreateLetterInput);
        sendSuccess(res, { letter }, 201, req.requestId);
      } catch (error) {
        next(error);
      }
    },

    updateLetter: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.auth) {
          next(new UnauthorizedError('Authentication required'));
          return;
        }
        const letter = await letterService.updateLetter(
          req.auth,
          getParam(req.params.id),
          req.body as UpdateLetterInput
        );
        sendSuccess(res, { letter }, 200, req.requestId);
      } catch (error) {
        next(error);
      }
    },

    deleteLetter: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.auth) {
          next(new UnauthorizedError('Authentication required'));
          return;
        }
        const result = await letterService.deleteLetter(req.auth, getParam(req.params.id));
        sendSuccess(res, result, 200, req.requestId);
      } catch (error) {
        next(error);
      }
    },

    publishLetter: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.auth) {
          next(new UnauthorizedError('Authentication required'));
          return;
        }
        const result = await letterService.publishLetter(
          req.auth,
          getParam(req.params.id),
          (req.body as PublishLetterInput) ?? {}
        );
        sendSuccess(res, result, 200, req.requestId);
      } catch (error) {
        next(error);
      }
    },

    unpublishLetter: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        if (!req.auth) {
          next(new UnauthorizedError('Authentication required'));
          return;
        }
        const result = await letterService.unpublishLetter(req.auth, getParam(req.params.id));
        sendSuccess(res, result, 200, req.requestId);
      } catch (error) {
        next(error);
      }
    },

    getPublicLetter: async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const letter = await letterService.getPublicLetterByToken(getParam(req.params.token));
        sendSuccess(res, { letter }, 200, req.requestId);
      } catch (error) {
        next(error);
      }
    },
  };
}
