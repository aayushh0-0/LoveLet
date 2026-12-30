import { beforeEach, describe, expect, it } from 'vitest';
import { EDITOR_DRAFT_STORAGE_KEY, useEditorStore } from '../../../../stores/editor';
import {
  BOUQUET_DRAFT_STORAGE_KEY,
  useBouquetStore,
} from '../bouquetStore';

describe('useBouquetStore Phase 3 — flower arrangement', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useEditorStore.getState().resetDraft('birthday');
    useBouquetStore.getState().resetDraft();
  });

  it('adds and deletes flowers on the bouquet canvas', () => {
    const id = useBouquetStore.getState().addFlower('rose');

    expect(useBouquetStore.getState().flowers).toHaveLength(1);
    expect(useBouquetStore.getState().flowers[0]).toMatchObject({
      id,
      type: 'rose',
    });
    expect(useBouquetStore.getState().selectedFlowerId).toBe(id);

    useBouquetStore.getState().removeFlower(id);
    expect(useBouquetStore.getState().flowers).toHaveLength(0);
    expect(useBouquetStore.getState().selectedFlowerId).toBeNull();
  });

  it('selects a flower and updates its colour, size, rotation, and position', () => {
    const roseId = useBouquetStore.getState().addFlower('rose');
    const tulipId = useBouquetStore.getState().addFlower('tulip');

    useBouquetStore.getState().selectFlower(roseId);
    expect(useBouquetStore.getState().selectedFlowerId).toBe(roseId);

    useBouquetStore.getState().updateFlower(roseId, { color: '#F4C2C2' });
    useBouquetStore.getState().updateFlower(roseId, { scale: 1.35 });
    useBouquetStore.getState().updateFlower(roseId, { rotation: 24 });
    useBouquetStore.getState().moveFlower(roseId, 32, 61);

    const rose = useBouquetStore.getState().flowers.find((flower) => flower.id === roseId);
    const tulip = useBouquetStore.getState().flowers.find((flower) => flower.id === tulipId);

    expect(rose).toMatchObject({
      color: '#F4C2C2',
      scale: 1.35,
      rotation: 24,
      x: 32,
      y: 61,
    });
    expect(tulip?.color).not.toBe('#F4C2C2');
  });

  it('undoes and redoes flower edits', () => {
    const id = useBouquetStore.getState().addFlower('lily');
    useBouquetStore.getState().updateFlower(id, { color: '#F8F1DE' });

    useBouquetStore.getState().undo();
    expect(useBouquetStore.getState().flowers[0]?.color).not.toBe('#F8F1DE');

    useBouquetStore.getState().undo();
    expect(useBouquetStore.getState().flowers).toHaveLength(0);

    useBouquetStore.getState().redo();
    expect(useBouquetStore.getState().flowers).toHaveLength(1);
    expect(useBouquetStore.getState().flowers[0]?.type).toBe('lily');
  });

  it('persists the flower draft locally without writing letter storage', () => {
    useEditorStore.getState().setTitle('A letter for Maya');
    useEditorStore.getState().saveDraftToStorage();

    const id = useBouquetStore.getState().addFlower('peony');
    useBouquetStore.getState().updateFlower(id, { color: '#F7D6E0', x: 44, y: 52 });
    useBouquetStore.getState().saveDraftToStorage();

    expect(window.localStorage.getItem(BOUQUET_DRAFT_STORAGE_KEY)).toContain('peony');
    expect(window.localStorage.getItem(BOUQUET_DRAFT_STORAGE_KEY)).toContain('#F7D6E0');
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).toContain('A letter for Maya');
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).not.toContain('peony');

    useBouquetStore.getState().resetDraft();
    expect(useBouquetStore.getState().flowers).toHaveLength(0);

    useBouquetStore.getState().hydrateDraftFromStorage();
    expect(useBouquetStore.getState().flowers).toHaveLength(1);
    expect(useBouquetStore.getState().flowers[0]).toMatchObject({
      type: 'peony',
      color: '#F7D6E0',
      x: 44,
      y: 52,
    });
    expect(useEditorStore.getState().title).toBe('A letter for Maya');
  });
});
