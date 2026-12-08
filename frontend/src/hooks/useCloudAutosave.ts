import { QueryClientContext } from '@tanstack/react-query';
import * as React from 'react';
import type { CloudLetter } from '@letters/shared';
import { ApiRequestError, lettersApi } from '../lib/api';
import {
  buildCloudLetterInput,
  hasMeaningfulDraftContent,
  useEditorStore,
} from '../stores/editor';

export interface UseCloudAutosaveOptions {
  enabled: boolean;
  paused?: boolean;
  debounceMs?: number;
  onLetterCreated?: (letter: CloudLetter) => void;
}

const RETRY_DELAYS_MS = [1000, 2500] as const;

function isRetryableError(error: unknown): boolean {
  if (error instanceof ApiRequestError) {
    return error.status === 0 || error.status >= 500;
  }
  return true;
}

export function useCloudAutosave({
  enabled,
  paused = false,
  debounceMs = 1400,
  onLetterCreated,
}: UseCloudAutosaveOptions) {
  const queryClient = React.useContext(QueryClientContext);
  const cloudDirty = useEditorStore((state) => state.cloudDirty);
  const editSeq = useEditorStore((state) => state.editSeq);
  const cloudSaveStatus = useEditorStore((state) => state.cloudSaveStatus);

  const mountedRef = React.useRef(true);
  const inFlightRef = React.useRef(false);
  const inFlightPromiseRef = React.useRef<Promise<CloudLetter | null> | null>(null);
  const queuedRef = React.useRef(false);
  const debounceTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const onLetterCreatedRef = React.useRef(onLetterCreated);

  React.useEffect(() => {
    onLetterCreatedRef.current = onLetterCreated;
  }, [onLetterCreated]);

  const clearTimers = React.useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (retryTimerRef.current) {
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimers();
    };
  }, [clearTimers]);

  const performSave = React.useCallback(
    async (
      isAutoSave: boolean,
      options?: { forceVersion?: number; retryAttempt?: number }
    ): Promise<CloudLetter | null> => {
      if (!enabled) return null;

      if (inFlightRef.current) {
        queuedRef.current = true;
        if (!isAutoSave && inFlightPromiseRef.current) {
          const settled = await inFlightPromiseRef.current;
          const afterState = useEditorStore.getState();
          if (afterState.cloudDirty && afterState.cloudSaveStatus !== 'conflict' && !inFlightRef.current) {
            return performSave(false, options);
          }
          return settled;
        }
        return null;
      }

      const state = useEditorStore.getState();
      if (state.cloudSaveStatus === 'conflict' && options?.forceVersion === undefined) {
        return null;
      }

      // Avoid creating empty cloud records from an untouched blank editor during autosave
      if (isAutoSave && !state.cloudLetterId && !hasMeaningfulDraftContent(state)) {
        return null;
      }

      const requestEditSeq = state.editSeq;
      const hadCloudId = Boolean(state.cloudLetterId);
      const payload = buildCloudLetterInput(state, isAutoSave);
      const retryAttempt = options?.retryAttempt ?? 0;

      inFlightRef.current = true;
      useEditorStore.getState().setCloudSyncMeta({
        cloudSaveStatus: 'saving',
        cloudSaveError: null,
      });

      let shouldRunQueued = false;
      let savePromise!: Promise<CloudLetter | null>;

      savePromise = (async (): Promise<CloudLetter | null> => {
        try {
          const saved = state.cloudLetterId
            ? await lettersApi.update(state.cloudLetterId, {
                ...payload,
                expectedVersion: options?.forceVersion ?? state.cloudVersion ?? undefined,
              })
            : await lettersApi.create(payload);

          if (!mountedRef.current) return saved;

          const latestState = useEditorStore.getState();
          const hasNewerLocalEdits = latestState.editSeq !== requestEditSeq;

          latestState.setCloudSyncMeta({
            cloudLetterId: saved.id,
            cloudVersion: saved.version,
            cloudUpdatedAt: saved.updatedAt,
            conflictLetter: null,
            cloudSaveError: null,
            lastSavedAt: saved.lastAutoSavedAt ?? saved.updatedAt,
            cloudDirty: hasNewerLocalEdits,
            isDirty: hasNewerLocalEdits,
            cloudSaveStatus: hasNewerLocalEdits ? 'unsaved' : 'saved',
          });

          useEditorStore.getState().saveDraftToStorage();
          if (hasNewerLocalEdits) {
            useEditorStore.getState().setCloudSyncMeta({
              cloudDirty: true,
              isDirty: true,
              cloudSaveStatus: 'unsaved',
            });
            shouldRunQueued = true;
          }

          if (queryClient) {
            queryClient.setQueryData(['letter', saved.id], saved);
            void queryClient.invalidateQueries({ queryKey: ['letters'] });
          }

          if (!hadCloudId) {
            onLetterCreatedRef.current?.(saved);
          }

          return saved;
        } catch (err) {
          if (!mountedRef.current) return null;

          if (err instanceof ApiRequestError && err.status === 409) {
            const details =
              err.details && typeof err.details === 'object'
                ? (err.details as { latestLetter?: CloudLetter })
                : {};
            useEditorStore.getState().setCloudSyncMeta({
              cloudSaveStatus: 'conflict',
              cloudSaveError: err.message,
              conflictLetter: details.latestLetter ?? null,
            });
            queuedRef.current = false;
            return null;
          }

          if (err instanceof ApiRequestError && err.status === 401) {
            useEditorStore.getState().saveDraftToStorage();
            useEditorStore.getState().setCloudSyncMeta({
              cloudSaveStatus: 'error',
              cloudSaveError:
                'Your session expired. Sign in again to resume saving to the cloud; your local draft is safe.',
            });
            queuedRef.current = false;
            return null;
          }

          if (isRetryableError(err) && retryAttempt < RETRY_DELAYS_MS.length) {
            const delay = RETRY_DELAYS_MS[retryAttempt];
            retryTimerRef.current = setTimeout(() => {
              if (mountedRef.current) {
                void performSave(isAutoSave, {
                  forceVersion: options?.forceVersion,
                  retryAttempt: retryAttempt + 1,
                });
              }
            }, delay);
            return null;
          }

          useEditorStore.getState().setCloudSyncMeta({
            cloudSaveStatus: 'error',
            cloudSaveError:
              err instanceof Error ? err.message : 'Unable to save your letter to the cloud.',
          });
          return null;
        } finally {
          inFlightRef.current = false;
          if (inFlightPromiseRef.current === savePromise) {
            inFlightPromiseRef.current = null;
          }
          if (queuedRef.current || shouldRunQueued) {
            queuedRef.current = false;
            if (mountedRef.current && useEditorStore.getState().cloudSaveStatus !== 'conflict') {
              void performSave(true);
            }
          }
        }
      })();

      inFlightPromiseRef.current = savePromise;
      return savePromise;
    },
    [enabled, queryClient]
  );

  React.useEffect(() => {
    if (!enabled || paused || !cloudDirty || cloudSaveStatus === 'conflict') {
      return undefined;
    }

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null;
      void performSave(true);
    }, debounceMs);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, [enabled, paused, cloudDirty, editSeq, cloudSaveStatus, debounceMs, performSave]);

  const saveNow = React.useCallback(
    async (options?: { forceVersion?: number }) => {
      clearTimers();
      return performSave(false, options);
    },
    [clearTimers, performSave]
  );

  return {
    saveNow,
    retrySave: () => saveNow(),
  };
}
