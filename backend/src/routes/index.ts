import { Router } from 'express';
import { createAuthRouter, type AuthRouterDeps } from './auth.js';
import { createHealthRouter } from './health.js';

export interface ApiRouterDeps {
  auth?: AuthRouterDeps;
}

export function createApiRouter(deps: ApiRouterDeps = {}): Router {
  const router = Router();
  router.use('/health', createHealthRouter());
  router.use('/auth', createAuthRouter(deps.auth));
  return router;
}
