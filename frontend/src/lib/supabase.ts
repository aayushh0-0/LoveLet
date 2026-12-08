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

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim();
  if (configured) {
    const cleaned = configured.replace(/\/+$/, '');
    try {
      const parsed = new URL(cleaned);
      if (parsed.pathname === '/' || parsed.pathname === '') {
        return `${parsed.origin}/api`;
      }
    } catch {
      // Allow relative API base paths such as /api
    }
    return cleaned;
  }

  if (import.meta.env.PROD && import.meta.env.MODE !== 'test') {
    throw new Error('VITE_API_BASE_URL is not configured for production.');
  }

  return 'http://localhost:5001/api';
}
