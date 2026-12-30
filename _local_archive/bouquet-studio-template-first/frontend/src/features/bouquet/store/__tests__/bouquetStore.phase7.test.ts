import { beforeEach, describe, expect, it } from 'vitest';
import { flowerArtworkFitsWrap, STUDIO_WRAP_INSETS } from '../../data/compositionBounds';
import { BOUQUET_DRAFT_STORAGE_KEY, useBouquetStore } from '../bouquetStore';

describe('useBouquetStore Phase 7 — wrap-aware flower placement', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useBouquetStore.getState().resetDraft();
    useBouquetStore.getState().setCompositionSize(412, 568);
  });

  it('keeps a scaled and rotated flower inside the wrapping after a drag to the edge', () => {
    const id = useBouquetStore.getState().addFlower('rose');
    useBouquetStore.getState().updateFlower(id, { scale: 1.8, rotation: 90 });
    useBouquetStore.getState().moveFlower(id, 8, 10);

    const flower = useBouquetStore.getState().flowers[0];
    expect(flower).toBeDefined();
    expect(
      flowerArtworkFitsWrap(flower!, { width: 412, height: 568 }, STUDIO_WRAP_INSETS)
    ).toBe(true);
  });

  it('does not rewrite an already fitting saved arrangement on hydrate', () => {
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
              id: 'rose',
              type: 'rose',
              color: '#C4454A',
              x: 48,
              y: 42,
              scale: 1.2,
              rotation: 8,
              flipX: false,
              zIndex: 1,
            },
          ],
          decorations: [],
        },
      })
    );

    useBouquetStore.getState().hydrateDraftFromStorage();
    expect(useBouquetStore.getState().flowers[0]?.x).toBe(48);
    expect(useBouquetStore.getState().flowers[0]?.y).toBe(42);
  });

  it('does not persist a viewport-only wrap correction over a saved bouquet', () => {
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
              id: 'rose',
              type: 'rose',
              color: '#C4454A',
              x: 31.89683724576655,
              y: 29.271436331142663,
              scale: 1.4,
              rotation: 24,
              flipX: false,
              zIndex: 1,
            },
          ],
          decorations: [],
        },
      })
    );

    useBouquetStore.getState().resetDraft();
    useBouquetStore.getState().hydrateDraftFromStorage();
    useBouquetStore.getState().setCompositionSize(740, 460);

    const stored = JSON.parse(window.localStorage.getItem(BOUQUET_DRAFT_STORAGE_KEY) ?? '{}') as {
      version?: number;
      legacyDraft?: { flowers?: Array<{ x: number; y: number }> };
    };
    expect(stored.version).toBe(2);
    expect(stored.legacyDraft?.flowers?.[0]?.x).toBe(31.89683724576655);
    expect(stored.legacyDraft?.flowers?.[0]?.y).toBe(29.271436331142663);
    expect(
      flowerArtworkFitsWrap(
        useBouquetStore.getState().flowers[0]!,
        { width: 740, height: 460 },
        STUDIO_WRAP_INSETS
      )
    ).toBe(true);
  });
});
