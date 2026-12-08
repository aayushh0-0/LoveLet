import { QueryClient } from '@tanstack/react-query';
import { ApiRequestError } from './api';

const NON_RETRYABLE_STATUSES = new Set([400, 401, 403, 404, 409, 422, 429]);

export function shouldRetryAppQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1) {
    return false;
  }
  if (error instanceof ApiRequestError && NON_RETRYABLE_STATUSES.has(error.status)) {
    return false;
  }
  return true;
}

export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 30,
        retry: shouldRetryAppQuery,
      },
    },
  });
}
