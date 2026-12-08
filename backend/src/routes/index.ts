import { Router } from 'express';
import type { AppEnv } from '../config/env.js';
import { createAuthRouter, type AuthRouterDeps } from './auth.js';
import { createHealthRouter } from './health.js';
import { createLettersRouter, type LettersRouterDeps } from './letters.js';
import { createPublicLettersRouter } from './publicLetters.js';

export interface ApiRouterDeps {
  auth?: AuthRouterDeps;
  letters?: LettersRouterDeps;
  env?: AppEnv;
}

export function createApiRouter(deps: ApiRouterDeps = {}): Router {
  const router = Router();
  router.use('/health', createHealthRouter(deps.env));
  router.use('/auth', createAuthRouter(deps.auth));
  router.use('/letters', createLettersRouter(deps.letters));
  router.use(
    '/public/letters',
    createPublicLettersRouter({ letterService: deps.letters?.letterService })
  );
  return router;
}
