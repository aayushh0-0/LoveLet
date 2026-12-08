import { Router } from 'express';
import type { AppEnv } from '../config/env.js';
import { createAuthRouter, type AuthRouterDeps } from './auth.js';
import { createHealthRouter } from './health.js';

export interface ApiRouterDeps {
  auth?: AuthRouterDeps;
  env?: AppEnv;
}

export function createApiRouter(deps: ApiRouterDeps = {}): Router {
  const router = Router();
  router.use('/health', createHealthRouter(deps.env));
  router.use('/auth', createAuthRouter(deps.auth));
  return router;
}
