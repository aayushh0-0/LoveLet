import { Router } from 'express';
import { createLetterController } from '../controllers/letterController.js';
import { validateRequest } from '../middleware/validate.js';
import type { LetterService } from '../services/letterService.js';
import { publicTokenParamSchema } from '../validators/letterSchemas.js';

export interface PublicLettersRouterDeps {
  letterService?: LetterService;
}

export function createPublicLettersRouter(deps: PublicLettersRouterDeps = {}): Router {
  const router = Router();
  const controller = createLetterController(deps.letterService);

  router.get(
    '/:token',
    validateRequest({ params: publicTokenParamSchema }),
    controller.getPublicLetter
  );

  return router;
}
