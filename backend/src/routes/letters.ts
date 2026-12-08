import { Router } from 'express';
import { createLetterController } from '../controllers/letterController.js';
import { createRequireAuth, type AccessTokenVerifier } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import type { LetterService } from '../services/letterService.js';
import {
  createLetterBodySchema,
  letterIdParamSchema,
  publishLetterBodySchema,
  updateLetterBodySchema,
} from '../validators/letterSchemas.js';

export interface LettersRouterDeps {
  verifyToken?: AccessTokenVerifier;
  letterService?: LetterService;
}

export function createLettersRouter(deps: LettersRouterDeps = {}): Router {
  const router = Router();
  const requireAuth = createRequireAuth(deps.verifyToken);
  const controller = createLetterController(deps.letterService);

  router.use(requireAuth);

  router.get('/', controller.listLetters);
  router.post('/', validateRequest({ body: createLetterBodySchema }), controller.createLetter);
  router.get('/:id', validateRequest({ params: letterIdParamSchema }), controller.getLetter);
  router.patch(
    '/:id',
    validateRequest({ params: letterIdParamSchema, body: updateLetterBodySchema }),
    controller.updateLetter
  );
  router.post(
    '/:id/publish',
    validateRequest({ params: letterIdParamSchema, body: publishLetterBodySchema }),
    controller.publishLetter
  );
  router.post(
    '/:id/unpublish',
    validateRequest({ params: letterIdParamSchema }),
    controller.unpublishLetter
  );
  router.delete('/:id', validateRequest({ params: letterIdParamSchema }), controller.deleteLetter);

  return router;
}
