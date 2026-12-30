import { beforeEach, describe, expect, it } from 'vitest';
import { EDITOR_DRAFT_STORAGE_KEY, useEditorStore } from '../../../../stores/editor';
import {
  DECORATION_COMPOSITION_BOUNDS,
  fitArrangement,
  FLOWER_COMPOSITION_BOUNDS,
} from '../../data/compositionBounds';
import { BOUQUET_DRAFT_STORAGE_KEY, useBouquetStore } from '../bouquetStore';

describe('useBouquetStore Phase 6 — composition bounds', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useEditorStore.getState().resetDraft('birthday');
    useBouquetStore.getState().resetDraft();
  });

  it('keeps newly placed and dragged flowers inside the wrapping bounds', () => {
    const id = useBouquetStore.getState().addFlower('rose');
    useBouquetStore.getState().moveFlower(id, 8, 4);

    const flower = useBouquetStore.getState().flowers[0];
    expect(flower?.x).toBe(FLOWER_COMPOSITION_BOUNDS.minX);
    expect(flower?.y).toBe(FLOWER_COMPOSITION_BOUNDS.minY);
  });

  it('fits an off-canvas saved arrangement without collapsing relative order', () => {
    window.localStorage.setItem(
      BOUQUET_DRAFT_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        savedAt: '2026-12-30T00:00:00.000Z',
        snapshot: {
          recipientName: 'Clara',
          senderName: 'Julian',
          message: 'Bloom for me.',
          wrappingId: 'blush-pink',
          ribbonStyleId: 'trailing-sash',
          ribbonColor: '#C45C74',
          ribbonFinish: 'satin',
          bowStyle: 'classic',
          ribbonWidth: 14,
          flowers: [
            {
              id: 'left',
              type: 'rose',
              color: '#C4454A',
              x: 12,
              y: 30,
              scale: 1.2,
              rotation: 8,
              flipX: false,
              zIndex: 1,
            },
            {
              id: 'right',
              type: 'lily',
              color: '#F7F1E4',
              x: 58,
              y: 50,
              scale: 1,
              rotation: 0,
              flipX: false,
              zIndex: 2,
            },
          ],
          decorations: [
            {
              id: 'heart',
              type: 'heart',
              x: 10,
              y: 12,
              scale: 1,
              rotation: -8,
              zIndex: 30,
            },
          ],
        },
      })
    );

    useBouquetStore.getState().hydrateDraftFromStorage();

    const [left, right] = useBouquetStore.getState().flowers;
    expect(left.x).toBeGreaterThanOrEqual(FLOWER_COMPOSITION_BOUNDS.minX);
    expect(right.x).toBeLessThanOrEqual(FLOWER_COMPOSITION_BOUNDS.maxX);
    expect(left.x).toBeLessThan(right.x);
    expect(left.y).toBeLessThan(right.y);
    expect(useBouquetStore.getState().decorations[0]?.x).toBeGreaterThanOrEqual(
      DECORATION_COMPOSITION_BOUNDS.minX
    );
    expect(useBouquetStore.getState().recipientName).toBe('Clara');
    expect(window.localStorage.getItem(BOUQUET_DRAFT_STORAGE_KEY)).toContain('Clara');
    expect(window.localStorage.getItem(EDITOR_DRAFT_STORAGE_KEY)).toBeNull();
  });

  it('preserves an already in-bounds arrangement across hydrate', () => {
    const fitted = fitArrangement(
      [
        { x: 40, y: 48 },
        { x: 60, y: 52 },
      ],
      FLOWER_COMPOSITION_BOUNDS
    );

    expect(fitted).toEqual([
      { x: 40, y: 48 },
      { x: 60, y: 52 },
    ]);
  });
});
