import type { HealthStatus } from '@letters/shared';
import { isSupabaseConfigured } from '../lib/supabase.js';

export function getHealthStatus(): HealthStatus {
  const configured = isSupabaseConfigured();
  return {
    status: 'ok',
    service: 'aesthetic-letters-api',
    timestamp: new Date().toISOString(),
    database: configured ? 'configured' : 'unconfigured',
  };
}
