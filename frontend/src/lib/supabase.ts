import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  '';

function isSupabaseApiOrigin(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      ['http:', 'https:'].includes(url.protocol) &&
      url.pathname === '/' &&
      !url.search &&
      !url.hash
    );
  } catch {
    return false;
  }
}

export const isSupabaseAuthConfigured = Boolean(
  supabasePublishableKey && isSupabaseApiOrigin(supabaseUrl)
);

export const supabase: SupabaseClient | null = isSupabaseAuthConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        flowType: 'pkce',
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export const PRODUCTION_API_BASE_URL = 'https://aesthetic-letters-api.onrender.com/api';

function isLoopbackHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower === '[::1]' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.localhost')
  );
}

export interface ResolveApiBaseUrlOptions {
  configured?: string;
  isProduction?: boolean;
}

export function resolveApiBaseUrl(options: ResolveApiBaseUrlOptions = {}): string {
  const isProd =
    options.isProduction ??
    (import.meta.env.PROD && import.meta.env.MODE !== 'test');

  const configured = (options.configured ?? import.meta.env.VITE_API_BASE_URL)?.trim();
  if (configured) {
    const cleaned = configured.replace(/\/+$/, '');
    try {
      const parsed = new URL(cleaned);
      if (isProd && (isLoopbackHost(parsed.hostname) || parsed.protocol !== 'https:')) {
        return PRODUCTION_API_BASE_URL;
      }
      if (parsed.pathname === '/' || parsed.pathname === '') {
        return `${parsed.origin}/api`;
      }
      return cleaned;
    } catch {
      if (!isProd && cleaned.startsWith('/') && !cleaned.startsWith('//')) {
        return cleaned;
      }
      if (isProd) {
        return PRODUCTION_API_BASE_URL;
      }
    }
    return cleaned;
  }

  if (isProd) {
    return PRODUCTION_API_BASE_URL;
  }

  return 'http://localhost:5001/api';
}

export function getApiBaseUrl(): string {
  return resolveApiBaseUrl();
}
