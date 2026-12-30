import { beforeEach, describe, expect, it } from 'vitest';
import { EDITOR_DRAFT_STORAGE_KEY, useEditorStore } from '../../../../stores/editor';
import { BOUQUET_DRAFT_STORAGE_KEY, useBouquetStore } from '../bouquetStore';

describe('useBouquetStore Phase 5 — reveal reset isolation', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useEditorStore.getState().resetDraft('birthday');
    useBouquetStore.getState().resetDraft();
  });

  it('clears only the bouquet draft storage key when starting a new bouquet', () => {
    useEditorStore.getState().setTitle('A letter for Maya');
    useEditorStore.getState().saveDraftToStorage();
    useBouquetStore.getState().addFlower('rose');
    useBouquetStore.getState().setMessage('For you.');
    useBouquetStore.getState().saveDraftToStorage();

    useBouquetStore.getState().clearPersistedDraft();

    expect(window.localStorage.getItem(BOUQUET_DRAFT_STORAGE_KEY)).toBeNull();
    expect(useBouquetStore.getState().flowers).toHaveLength(0);
    expect(useBouquetStore.getState().message).toBe('');
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).toContain('A letter for Maya');
    expect(useEditorStore.getState().title).toBe('A letter for Maya');
  });
});
