import { Router } from 'express';
import { createAuthController, type ProfileResolver } from '../controllers/authController.js';
import { createRequireAuth, type AccessTokenVerifier } from '../middleware/auth.js';

export interface AuthRouterDeps {
  verifyToken?: AccessTokenVerifier;
  resolveProfile?: ProfileResolver;
}

export function createAuthRouter(deps: AuthRouterDeps = {}): Router {
  const router = Router();
  const requireAuth = createRequireAuth(deps.verifyToken);
  const controller = createAuthController(deps.resolveProfile);

  router.get('/me', requireAuth, controller.getMe);
  return router;
}
