import { describe, expect, it } from 'vitest';
import { GARDEN_FLOWERS } from '../gardenLayout';

describe('gardenLayout — central botanical cluster', () => {
  it('keeps the bouquet centred while allowing a lush natural spread', () => {
    const xs = GARDEN_FLOWERS.map((flower) => flower.xPercent);
    const span = Math.max(...xs) - Math.min(...xs);
    expect(span).toBeGreaterThanOrEqual(36);
    expect(span).toBeLessThanOrEqual(60);
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(20);
    expect(Math.max(...xs)).toBeLessThanOrEqual(80);
  });

  it('places the tallest flowers nearest the centre of the cluster', () => {
    const tallest = [...GARDEN_FLOWERS].sort((a, b) => b.stemHeight - a.stemHeight).slice(0, 3);
    for (const flower of tallest) {
      expect(Math.abs(flower.xPercent - 50)).toBeLessThanOrEqual(12);
    }
  });

  it('keeps smaller flowers around the lower edges of the cluster', () => {
    const shortest = [...GARDEN_FLOWERS].sort((a, b) => a.stemHeight - b.stemHeight).slice(0, 2);
    const tallest = Math.max(...GARDEN_FLOWERS.map((flower) => flower.stemHeight));
    for (const flower of shortest) {
      expect(flower.stemHeight).toBeLessThan(tallest - 40);
    }
  });
});
