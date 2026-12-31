import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  EDITOR_DRAFT_STORAGE_KEY,
  INITIAL_TEMPLATES,
  LEGACY_DRAFT_STORAGE_KEY,
  MAX_HISTORY_STEPS,
  useEditorStore,
} from '../editor';
import { handleEditorShortcutKeyDown } from '../../hooks/useEditorShortcuts';
import { getLetterMessage } from '../../components/editor/letterPagination';

describe('useEditorStore', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useEditorStore.getState().resetDraft('birthday');
  });

  it('1. initializes with expected default birthday state', () => {
    const state = useEditorStore.getState();

    expect(state.templateId).toBe('birthday');
    expect(state.title).toBe('');
    expect(state.recipientName).toBe('');
    expect(state.envelopeConfig).toEqual(INITIAL_TEMPLATES.birthday.defaultEnvelopeConfig);
    expect(state.environmentalEffect).toBe(INITIAL_TEMPLATES.birthday.defaultEnvironmentalEffect);
    expect(state.musicUrl).toBeNull();
    expect(state.pages).toHaveLength(1);
    expect(state.elements).toHaveLength(1);
    expect(state.activePageId).toBe(state.pages[0].id);
    expect(state.selectedElementId).toBe(state.pages[0].elements[0].id);
    expect(state.isDirty).toBe(false);
    expect(state.past).toHaveLength(0);
    expect(state.future).toHaveLength(0);
  });

  it('2. updates title and recipientName and syncs history/dirty state', () => {
    useEditorStore.getState().setTitle('Happy 25th!');
    useEditorStore.getState().setRecipientName('Maya');

    const state = useEditorStore.getState();
    expect(state.title).toBe('Happy 25th!');
    expect(state.recipientName).toBe('Maya');
    expect(state.isDirty).toBe(true);
    expect(state.past).toHaveLength(2);

    // Duplicate value does not push redundant history step
    useEditorStore.getState().setRecipientName('Maya');
    expect(useEditorStore.getState().past).toHaveLength(2);
  });

  it('3. edits active page content cleanly', () => {
    useEditorStore.getState().updatePrimaryMessage('Wishing you the brightest year ahead.');

    const state = useEditorStore.getState();
    expect(state.pages[0].elements[0].content.text).toBe('Wishing you the brightest year ahead.');
    expect(state.elements[0].content.text).toBe('Wishing you the brightest year ahead.');
    expect(state.isDirty).toBe(true);
  });

  it('4 & 5. switches templates, hydrates template defaults, and preserves user content', () => {
    useEditorStore.getState().setRecipientName('Alex');
    useEditorStore.getState().setTitle('From the heart');
    useEditorStore.getState().updatePrimaryMessage('I truly mean every word.');

    useEditorStore.getState().switchTemplate('apology');

    const state = useEditorStore.getState();
    expect(state.templateId).toBe('apology');
    expect(state.envelopeConfig).toEqual(INITIAL_TEMPLATES.apology.defaultEnvelopeConfig);
    expect(state.environmentalEffect).toBe(INITIAL_TEMPLATES.apology.defaultEnvironmentalEffect);
    expect(state.pages[0].backgroundConfig).toEqual(
      INITIAL_TEMPLATES.apology.defaultBackgroundConfig
    );
    expect(state.pages[0].elements[0].styleConfig.fontFamily).toBe(
      INITIAL_TEMPLATES.apology.defaultFontFamily
    );
    expect(state.pages[0].elements[0].styleConfig.italic).toBe(true);

    // User-authored text must be preserved
    expect(state.recipientName).toBe('Alex');
    expect(state.title).toBe('From the heart');
    expect(state.pages[0].elements[0].content.text).toBe('I truly mean every word.');
  });

  it('6. undoes edits in reverse order', () => {
    useEditorStore.getState().setTitle('First');
    useEditorStore.getState().setTitle('Second');

    useEditorStore.getState().undo();
    expect(useEditorStore.getState().title).toBe('First');
    expect(useEditorStore.getState().canUndo()).toBe(true);
    expect(useEditorStore.getState().canRedo()).toBe(true);

    useEditorStore.getState().undo();
    expect(useEditorStore.getState().title).toBe('');
    expect(useEditorStore.getState().canUndo()).toBe(false);
  });

  it('7. redoes undone edits', () => {
    useEditorStore.getState().setRecipientName('Sam');
    useEditorStore.getState().undo();
    expect(useEditorStore.getState().recipientName).toBe('');

    useEditorStore.getState().redo();
    expect(useEditorStore.getState().recipientName).toBe('Sam');
    expect(useEditorStore.getState().canRedo()).toBe(false);
  });

  it('8. clears redo history when a new edit happens after undo', () => {
    useEditorStore.getState().setTitle('Draft 1');
    useEditorStore.getState().setTitle('Draft 2');
    useEditorStore.getState().undo();
    expect(useEditorStore.getState().canRedo()).toBe(true);

    useEditorStore.getState().setTitle('Draft 3');
    expect(useEditorStore.getState().title).toBe('Draft 3');
    expect(useEditorStore.getState().canRedo()).toBe(false);
    expect(useEditorStore.getState().future).toHaveLength(0);
  });

  it('9. caps undo history at 50 steps', () => {
    for (let i = 1; i <= 65; i += 1) {
      useEditorStore.getState().setTitle(`Title ${i}`);
    }

    const state = useEditorStore.getState();
    expect(state.past).toHaveLength(MAX_HISTORY_STEPS);
    expect(state.title).toBe('Title 65');

    // Undo 50 times should stop at Title 15
    for (let i = 0; i < MAX_HISTORY_STEPS; i += 1) {
      useEditorStore.getState().undo();
    }
    expect(useEditorStore.getState().title).toBe('Title 15');
    expect(useEditorStore.getState().canUndo()).toBe(false);
  });

  it('10. manages multiple pages, activePageId, and selectedElementId cleanly', () => {
    const firstPageId = useEditorStore.getState().activePageId;
    useEditorStore.getState().addPage();

    let state = useEditorStore.getState();
    expect(state.pages).toHaveLength(2);
    const secondPageId = state.pages[1].id;
    expect(state.activePageId).toBe(secondPageId);
    expect(state.selectedElementId).toBe(state.pages[1].elements[0].id);

    useEditorStore.getState().updatePrimaryMessage('Page two memories');
    expect(useEditorStore.getState().pages[0].elements[0].content.text).toBe('Page two memories');
    expect(useEditorStore.getState().pages[1].elements[0].content.text).toBe('');
    expect(getLetterMessage(useEditorStore.getState().pages)).toBe('Page two memories');

    // Switching active page should not push undo history
    const pastBeforeSwitch = useEditorStore.getState().past.length;
    useEditorStore.getState().setActivePage(firstPageId);
    state = useEditorStore.getState();
    expect(state.activePageId).toBe(firstPageId);
    expect(state.selectedElementId).toBe(state.pages[0].elements[0].id);
    expect(state.past).toHaveLength(pastBeforeSwitch);

    useEditorStore.getState().removePage(secondPageId);
    expect(useEditorStore.getState().pages).toHaveLength(1);
    expect(useEditorStore.getState().activePageId).toBe(firstPageId);
  });

  it('stores measured page segments without creating undo steps and recombines them after restore', () => {
    useEditorStore.getState().updatePrimaryMessage('A complete letter across two pages.');
    const historyLength = useEditorStore.getState().past.length;

    useEditorStore.getState().reflowPrimaryMessage([
      'A complete letter ',
      'across two pages.',
    ]);

    let state = useEditorStore.getState();
    expect(state.pages).toHaveLength(2);
    expect(state.pages[1].id).toMatch(/^auto-page-/);
    expect(getLetterMessage(state.pages)).toBe('A complete letter across two pages.');
    expect(state.past).toHaveLength(historyLength);

    state.saveDraftToStorage();
    state.resetDraft('birthday');
    expect(state.hydrateDraftFromStorage(null)).toBe(true);
    expect(getLetterMessage(useEditorStore.getState().pages)).toBe(
      'A complete letter across two pages.'
    );

    useEditorStore.getState().reflowPrimaryMessage(['A complete letter across two pages.']);
    expect(useEditorStore.getState().pages).toHaveLength(1);
  });

  it('11. tracks isDirty across edits and saveDraftToStorage', () => {
    expect(useEditorStore.getState().isDirty).toBe(false);
    useEditorStore.getState().setTitle('Unsaved note');
    expect(useEditorStore.getState().isDirty).toBe(true);

    const saved = useEditorStore.getState().saveDraftToStorage();
    expect(saved).toBe(true);
    expect(useEditorStore.getState().isDirty).toBe(false);
    expect(useEditorStore.getState().lastSavedAt).not.toBeNull();
  });

  it('12. persists and hydrates drafts safely without template clobbering or base64 media', () => {
    useEditorStore.getState().switchTemplate('apology');
    useEditorStore.getState().setRecipientName('Jordan');
    useEditorStore.getState().setTitle('I am sorry');
    useEditorStore.getState().updatePrimaryMessage('Please forgive me.');
    useEditorStore.getState().setMusicUrl('data:audio/mp3;base64,AAAABBBBCCCC');
    useEditorStore.getState().saveDraftToStorage();

    // Reset in-memory store to birthday default, then hydrate without URL query param
    useEditorStore.getState().resetDraft('birthday');
    const restored = useEditorStore.getState().hydrateDraftFromStorage(null);

    const state = useEditorStore.getState();
    expect(restored).toBe(true);
    expect(state.templateId).toBe('apology');
    expect(state.recipientName).toBe('Jordan');
    expect(state.title).toBe('I am sorry');
    expect(state.pages[0].elements[0].content.text).toBe('Please forgive me.');
    expect(state.musicUrl).toBeNull();
    expect(state.isDirty).toBe(false);
  });

  it('handles malformed localStorage data and legacy drafts gracefully', () => {
    window.localStorage.setItem(EDITOR_DRAFT_STORAGE_KEY, '{broken json');
    window.localStorage.setItem(
      LEGACY_DRAFT_STORAGE_KEY,
      JSON.stringify({
        templateId: 'apology',
        recipientName: 'Elena',
        letterTitle: 'Legacy Title',
        message: 'Legacy body',
      })
    );

    const restored = useEditorStore.getState().hydrateDraftFromStorage(null);
    const state = useEditorStore.getState();
    expect(restored).toBe(true);
    expect(state.templateId).toBe('apology');
    expect(state.recipientName).toBe('Elena');
    expect(state.title).toBe('Legacy Title');
    expect(state.pages[0].elements[0].content.text).toBe('Legacy body');

    // Completely invalid storage falls back to requested template
    window.localStorage.clear();
    window.localStorage.setItem(EDITOR_DRAFT_STORAGE_KEY, '"not-an-object"');
    const fallbackRestored = useEditorStore.getState().hydrateDraftFromStorage('apology');
    expect(fallbackRestored).toBe(false);
    expect(useEditorStore.getState().templateId).toBe('apology');
  });
});

describe('useEditorShortcuts', () => {
  it('triggers undo and redo on Cmd/Ctrl+Z and Cmd/Ctrl+Shift+Z outside inputs', () => {
    const undo = vi.fn();
    const redo = vi.fn();
    const div = document.createElement('div');

    const handledMacUndo = handleEditorShortcutKeyDown(
      { key: 'z', metaKey: true, ctrlKey: false, shiftKey: false, altKey: false, target: div, preventDefault: vi.fn() },
      undo,
      redo
    );
    expect(handledMacUndo).toBe(true);
    expect(undo).toHaveBeenCalledTimes(1);

    const handledWinRedo = handleEditorShortcutKeyDown(
      { key: 'Z', metaKey: false, ctrlKey: true, shiftKey: true, altKey: false, target: div, preventDefault: vi.fn() },
      undo,
      redo
    );
    expect(handledWinRedo).toBe(true);
    expect(redo).toHaveBeenCalledTimes(1);
  });

  it('ignores shortcuts inside input, textarea, and contenteditable elements', () => {
    const undo = vi.fn();
    const redo = vi.fn();

    const input = document.createElement('input');
    const textarea = document.createElement('textarea');
    const editable = document.createElement('div');
    editable.setAttribute('contenteditable', 'true');

    [input, textarea, editable].forEach((el) => {
      const handled = handleEditorShortcutKeyDown(
        { key: 'z', metaKey: true, ctrlKey: false, shiftKey: false, altKey: false, target: el, preventDefault: vi.fn() },
        undo,
        redo
      );
      expect(handled).toBe(false);
    });

    expect(undo).not.toHaveBeenCalled();
    expect(redo).not.toHaveBeenCalled();
  });
});
