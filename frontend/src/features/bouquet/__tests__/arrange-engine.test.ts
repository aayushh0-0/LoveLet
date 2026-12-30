import { describe, expect, it } from 'vitest';
import { arrangeBouquet } from '../engine/arrangeBouquet';
import type { BloomId } from '../data/blooms';

const SIX: BloomId[] = ['rose', 'lily', 'daisy', 'tulip', 'peony', 'orchid'];

describe('arrangement engine', () => {
  it('returns the same layout for the same seed', () => {
    const a = arrangeBouquet(SIX, 42, 'broad-leaves', 1);
    const b = arrangeBouquet(SIX, 42, 'broad-leaves', 1);
    expect(a).toEqual(b);
  });

  it('changes positions when the seed changes and keeps the same flowers', () => {
    const a = arrangeBouquet(SIX, 1, 'feathery', 1);
    const b = arrangeBouquet(SIX, 2, 'feathery', 1);
    expect(a.blooms.map((bloom) => bloom.flowerId).sort()).toEqual(b.blooms.map((bloom) => bloom.flowerId).sort());
    expect(a.blooms.map((bloom) => `${bloom.x},${bloom.y},${bloom.rotation}`)).not.toEqual(
      b.blooms.map((bloom) => `${bloom.x},${bloom.y},${bloom.rotation}`)
    );
  });

  it('keeps flower positions when greenery changes', () => {
    const a = arrangeBouquet(SIX, 7, 'broad-leaves', 1);
    const b = arrangeBouquet(SIX, 7, 'round-leaf', 1);
    expect(a.blooms).toEqual(b.blooms);
    expect(a.greenery).not.toBe(b.greenery);
  });

  it('keeps every head inside the frame', () => {
    const ten: BloomId[] = ['rose', 'rose', 'lily', 'daisy', 'tulip', 'peony', 'orchid', 'sunflower', 'anemone', 'camellia'];
    const layout = arrangeBouquet(ten, 99, 'feathery', 1);
    for (const bloom of layout.blooms) {
      expect(bloom.x).toBeGreaterThan(16);
      expect(bloom.x).toBeLessThan(384);
      expect(bloom.y).toBeGreaterThan(16);
      expect(bloom.y).toBeLessThan(310);
    }
  });
});
