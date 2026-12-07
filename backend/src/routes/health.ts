import { Router } from 'express';
import { handleGetHealth } from '../controllers/healthController.js';

export function createHealthRouter(): Router {
  const router = Router();
  router.get('/', handleGetHealth);
  return router;
}
