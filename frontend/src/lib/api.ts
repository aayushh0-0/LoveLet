import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  CloudLetter,
  CloudLetterSummary,
  CreateLetterInput,
  DeleteLetterResponse,
  LetterResponse,
  LettersListResponse,
  PublicLetterResponse,
  PublicLetterView,
  PublishLetterInput,
  PublishLetterResponse,
  UnpublishLetterResponse,
  UpdateLetterInput,
} from '@letters/shared';
import { getApiBaseUrl, supabase } from './supabase';
import { useAuthStore } from '../stores/auth';

export class ApiRequestError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;
  public readonly retryAfterSeconds?: number;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: unknown,
    retryAfterSeconds?: number
  ) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export function parseRetryAfterSeconds(headers?: Headers): number | undefined {
  if (!headers || typeof headers.get !== 'function') {
    return undefined;
  }

  const rawRetryAfter = headers.get('Retry-After') ?? headers.get('retry-after');
  if (rawRetryAfter) {
    const trimmed = rawRetryAfter.trim();
    const numeric = Number(trimmed);
    if (Number.isFinite(numeric) && numeric >= 0) {
      return Math.ceil(numeric);
    }
    const parsedDate = Date.parse(trimmed);
    if (Number.isFinite(parsedDate)) {
      const deltaSeconds = Math.ceil((parsedDate - Date.now()) / 1000);
      return deltaSeconds > 0 ? deltaSeconds : 0;
    }
  }

  const rawReset = headers.get('RateLimit-Reset') ?? headers.get('ratelimit-reset');
  if (rawReset) {
    const resetVal = Number(rawReset.trim());
    if (Number.isFinite(resetVal) && resetVal > 0) {
      // Standard draft-6/7 RateLimit-Reset is delta seconds; Unix epoch seconds are > 1e9
      if (resetVal > 1_000_000_000) {
        const delta = Math.ceil(resetVal - Date.now() / 1000);
        return delta > 0 ? delta : 0;
      }
      return Math.ceil(resetVal);
    }
  }

  return undefined;
}

async function resolveAccessToken(): Promise<string> {
  const storeToken = useAuthStore.getState().session?.access_token;
  if (storeToken) {
    return storeToken;
  }

  if (supabase) {
    const { data } = await supabase.auth.getSession();
    const sessionToken = data.session?.access_token;
    if (sessionToken) {
      return sessionToken;
    }
  }

  throw new ApiRequestError(401, 'UNAUTHORIZED', 'Authentication session expired. Please sign in again.');
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  let baseUrl: string;
  try {
    baseUrl = getApiBaseUrl().replace(/\/+$/, '');
  } catch (err) {
    throw new ApiRequestError(
      0,
      'CONFIG_ERROR',
      err instanceof Error ? err.message : 'API base URL is not configured.'
    );
  }

  const token = await resolveAccessToken();
  const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (init.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers,
    });
  } catch {
    throw new ApiRequestError(
      0,
      'NETWORK_ERROR',
      'Unable to reach the server. Check your connection and try again.'
    );
  }

  let parsed: ApiSuccessResponse<T> | ApiErrorResponse | null = null;
  try {
    parsed = (await response.json()) as ApiSuccessResponse<T> | ApiErrorResponse;
  } catch {
    parsed = null;
  }

  if (!response.ok || !parsed || !parsed.success) {
    const errPayload = parsed && !parsed.success ? parsed.error : null;
    const retryAfterSeconds =
      response.status === 429 ? parseRetryAfterSeconds(response.headers) : undefined;
    throw new ApiRequestError(
      response.status,
      errPayload?.code || 'REQUEST_FAILED',
      errPayload?.message || `Request failed with status ${response.status}`,
      errPayload?.details,
      retryAfterSeconds
    );
  }

  return parsed.data;
}

export const lettersApi = {
  async list(): Promise<CloudLetterSummary[]> {
    const data = await apiFetch<LettersListResponse>('/letters', { method: 'GET' });
    return data.letters;
  },

  async get(id: string): Promise<CloudLetter> {
    const data = await apiFetch<LetterResponse>(`/letters/${encodeURIComponent(id)}`, {
      method: 'GET',
    });
    return data.letter;
  },

  async create(input: CreateLetterInput): Promise<CloudLetter> {
    const data = await apiFetch<LetterResponse>('/letters', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return data.letter;
  },

  async update(id: string, input: UpdateLetterInput): Promise<CloudLetter> {
    const data = await apiFetch<LetterResponse>(`/letters/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
    return data.letter;
  },

  async remove(id: string): Promise<DeleteLetterResponse> {
    return apiFetch<DeleteLetterResponse>(`/letters/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  async publish(id: string, input: PublishLetterInput = {}): Promise<PublishLetterResponse> {
    return apiFetch<PublishLetterResponse>(`/letters/${encodeURIComponent(id)}/publish`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async unpublish(id: string): Promise<UnpublishLetterResponse> {
    return apiFetch<UnpublishLetterResponse>(`/letters/${encodeURIComponent(id)}/unpublish`, {
      method: 'POST',
    });
  },
};

/**
 * Unauthenticated public recipient API client — intentionally sends NO bearer token.
 */
export const publicLettersApi = {
  async getByToken(token: string): Promise<PublicLetterView> {
    let baseUrl: string;
    try {
      baseUrl = getApiBaseUrl().replace(/\/+$/, '');
    } catch (err) {
      throw new ApiRequestError(
        0,
        'CONFIG_ERROR',
        err instanceof Error ? err.message : 'Public letter API is not configured.'
      );
    }
    const url = `${baseUrl}/public/letters/${encodeURIComponent(token)}`;

    let response: Response;
    try {
      response = await fetch(url, { method: 'GET' });
    } catch {
      throw new ApiRequestError(
        0,
        'NETWORK_ERROR',
        'Unable to reach the server. Check your connection and try again.'
      );
    }

    let parsed: ApiSuccessResponse<PublicLetterResponse> | ApiErrorResponse | null = null;
    try {
      parsed = (await response.json()) as
        | ApiSuccessResponse<PublicLetterResponse>
        | ApiErrorResponse;
    } catch {
      parsed = null;
    }

    if (!response.ok || !parsed || !parsed.success) {
      const errPayload = parsed && !parsed.success ? parsed.error : null;
      const retryAfterSeconds =
        response.status === 429 ? parseRetryAfterSeconds(response.headers) : undefined;
      const defaultMessage =
        response.status === 429
          ? 'Too many requests right now. Please wait a moment and try again.'
          : response.status >= 500
            ? 'We could not load this keepsake right now. Please try again shortly.'
            : 'This keepsake link is unavailable, unpublished, or has been revoked.';

      throw new ApiRequestError(
        response.status,
        errPayload?.code || (response.status === 429 ? 'RATE_LIMIT_EXCEEDED' : 'LETTER_UNAVAILABLE'),
        errPayload?.message || defaultMessage,
        errPayload?.details,
        retryAfterSeconds
      );
    }

    return parsed.data.letter;
  },
};
