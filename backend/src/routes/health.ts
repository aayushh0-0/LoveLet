import { Router } from 'express';
import type { AppEnv } from '../config/env.js';
import { handleGetHealth } from '../controllers/healthController.js';

export function createHealthRouter(env?: AppEnv): Router {
  const router = Router();
  router.get('/', (req, res) => handleGetHealth(req, res, env));
  return router;
}
