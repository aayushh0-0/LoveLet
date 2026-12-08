import type { HealthStatus } from '@letters/shared';
import { getEnv, type AppEnv } from '../config/env.js';
import { isSupabaseConfigured } from '../lib/supabase.js';

export function getHealthStatus(env: AppEnv = getEnv()): HealthStatus {
  const configured = isSupabaseConfigured(env);
  return {
    status: 'ok',
    service: 'aesthetic-letters-api',
    timestamp: new Date().toISOString(),
    database: configured ? 'configured' : 'unconfigured',
  };
}
