import type { UserProfile } from '@letters/shared';
import { createSupabaseAnonClient, isSupabaseConfigured } from '../lib/supabase.js';
import type { AuthenticatedUser } from '../types/express.js';
import { ServiceUnavailableError, UnauthorizedError } from '../utils/errors.js';

export async function verifySupabaseAccessToken(accessToken: string): Promise<AuthenticatedUser> {
  if (!isSupabaseConfigured()) {
    throw new ServiceUnavailableError('Authentication service is not configured yet');
  }

  const client = createSupabaseAnonClient(accessToken);
  if (!client) {
    throw new ServiceUnavailableError('Authentication service is not configured yet');
  }

  const { data, error } = await client.auth.getUser(accessToken);
  if (error || !data.user) {
    throw new UnauthorizedError('Invalid or expired authentication token');
  }

  const metadata = (data.user.user_metadata ?? {}) as Record<string, unknown>;
  const fullName =
    typeof metadata.full_name === 'string'
      ? metadata.full_name
      : typeof metadata.name === 'string'
        ? metadata.name
        : null;
  const avatarUrl =
    typeof metadata.avatar_url === 'string'
      ? metadata.avatar_url
      : typeof metadata.picture === 'string'
        ? metadata.picture
        : null;

  return {
    id: data.user.id,
    email: data.user.email ?? '',
    fullName,
    avatarUrl,
    accessToken,
  };
}

export async function getAuthenticatedProfile(authUser: AuthenticatedUser): Promise<UserProfile> {
  const nowIso = new Date().toISOString();
  const client = createSupabaseAnonClient(authUser.accessToken);

  if (client) {
    const { data, error } = await client
      .from('profiles')
      .select('id, email, full_name, avatar_url, created_at, updated_at')
      .eq('id', authUser.id)
      .maybeSingle();

    if (!error && data) {
      return {
        id: data.id as string,
        email: data.email as string,
        fullName: (data.full_name as string | null) ?? authUser.fullName,
        avatarUrl: (data.avatar_url as string | null) ?? authUser.avatarUrl,
        createdAt: data.created_at as string,
        updatedAt: data.updated_at as string,
      };
    }
  }

  return {
    id: authUser.id,
    email: authUser.email,
    fullName: authUser.fullName,
    avatarUrl: authUser.avatarUrl,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}
