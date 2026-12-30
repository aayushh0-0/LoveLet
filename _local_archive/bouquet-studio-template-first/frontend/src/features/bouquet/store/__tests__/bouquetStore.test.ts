import { beforeEach, describe, expect, it } from 'vitest';
import { EDITOR_DRAFT_STORAGE_KEY, useEditorStore } from '../../../../stores/editor';
import {
  BOUQUET_DRAFT_STORAGE_KEY,
  useBouquetStore,
} from '../bouquetStore';

describe('useBouquetStore', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useEditorStore.getState().resetDraft('birthday');
    useBouquetStore.getState().resetDraft();
  });

  it('uses a dedicated localStorage key and never writes letter draft storage', () => {
    expect(BOUQUET_DRAFT_STORAGE_KEY).toBe('lovelet-bouquet-draft-v1');
    expect(BOUQUET_DRAFT_STORAGE_KEY).not.toBe(EDITOR_DRAFT_STORAGE_KEY);

    useBouquetStore.getState().setRecipientName('Clara');
    useBouquetStore.getState().saveDraftToStorage();

    expect(window.localStorage.getItem(BOUQUET_DRAFT_STORAGE_KEY)).toContain('Clara');
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).toBeNull();
  });

  it('hydrates only bouquet fields and leaves the letter editor store unchanged', () => {
    useEditorStore.getState().setRecipientName('Letter Recipient');
    useEditorStore.getState().saveDraftToStorage();

    window.localStorage.setItem(
      BOUQUET_DRAFT_STORAGE_KEY,
      JSON.stringify({
        recipientName: 'Bouquet Recipient',
        message: 'Bloom for me.',
        wrappingId: 'parchment-wrap',
        ribbonStyleId: 'satin-bow',
        ribbonColor: '#741B20',
      })
    );

    useBouquetStore.getState().hydrateDraftFromStorage();

    expect(useBouquetStore.getState().recipientName).toBe('Bouquet Recipient');
    expect(useBouquetStore.getState().message).toBe('Bloom for me.');
    expect(useEditorStore.getState().recipientName).toBe('Letter Recipient');
  });
});
