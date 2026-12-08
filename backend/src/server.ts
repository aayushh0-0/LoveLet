import { createApp } from './app.js';
import { getEnv } from './config/env.js';
import { logger } from './utils/logger.js';

const env = getEnv();
if (env.NODE_ENV === 'production') {
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY || !env.SUPABASE_SECRET_KEY) {
    logger.warn('production_supabase_config_incomplete', {
      hasUrl: Boolean(env.SUPABASE_URL),
      hasPublishableKey: Boolean(env.SUPABASE_PUBLISHABLE_KEY),
      hasSecretKey: Boolean(env.SUPABASE_SECRET_KEY),
    });
  }
  if (env.FRONTEND_URL.startsWith('http://localhost')) {
    logger.warn('production_frontend_url_is_localhost', {
      frontendUrl: env.FRONTEND_URL,
    });
  }
}
const app = createApp({ env });

const server = app.listen(env.PORT, () => {
  logger.info('backend_server_started', {
    port: env.PORT,
    nodeEnv: env.NODE_ENV,
  });
});

let isShuttingDown = false;

function shutdown(signal: string): void {
  if (isShuttingDown) return;
  isShuttingDown = true;

  logger.info('backend_server_stopping', { signal });

  const forceExitTimer = setTimeout(() => {
    logger.error('backend_server_forced_exit', { signal });
    process.exit(1);
  }, 10000);
  forceExitTimer.unref();

  server.close((err) => {
    clearTimeout(forceExitTimer);
    if (err) {
      logger.error('backend_server_close_error', { message: err.message });
      process.exit(1);
    }
    logger.info('backend_server_stopped', { signal });
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  logger.error('unhandled_rejection', {
    reason: reason instanceof Error ? reason.message : String(reason),
  });
});

process.on('uncaughtException', (error) => {
  logger.error('uncaught_exception', { message: error.message });
  shutdown('uncaughtException');
});
