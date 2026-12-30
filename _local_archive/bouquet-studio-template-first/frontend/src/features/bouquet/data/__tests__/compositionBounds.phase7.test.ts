import { describe, expect, it } from 'vitest';
import {
  constrainFlowerToWrap,
  flowerArtworkFitsWrap,
  STUDIO_WRAP_INSETS,
} from '../compositionBounds';

describe('compositionBounds Phase 7 — visible flower artwork', () => {
  const canvas = { width: 412, height: 568 };

  it('detects a large rotated flower whose painted artwork leaves the wrapping', () => {
    expect(
      flowerArtworkFitsWrap(
        { x: 28, y: 32, scale: 1.8, rotation: 90 },
        canvas,
        STUDIO_WRAP_INSETS
      )
    ).toBe(false);
  });

  it('moves only as far as needed to keep painted artwork inside the wrapping', () => {
    const next = constrainFlowerToWrap(
      { x: 28, y: 32, scale: 1.8, rotation: 90 },
      canvas,
      STUDIO_WRAP_INSETS
    );

    expect(next.x).toBeGreaterThan(28);
    expect(
      flowerArtworkFitsWrap({ ...next, scale: 1.8, rotation: 90 }, canvas, STUDIO_WRAP_INSETS)
    ).toBe(true);
  });

  it('leaves a naturally placed flower unchanged when its artwork already fits', () => {
    const flower = { x: 52, y: 48, scale: 1, rotation: -5 };
    expect(constrainFlowerToWrap(flower, canvas, STUDIO_WRAP_INSETS)).toEqual({ x: 52, y: 48 });
  });
});
