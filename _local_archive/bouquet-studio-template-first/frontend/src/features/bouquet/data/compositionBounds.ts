export interface CompositionBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface PositionedItem {
  x: number;
  y: number;
}

export interface CanvasSize {
  width: number;
  height: number;
}

export interface WrapInsets {
  topPx: number;
  rightRatio: number;
  bottomRatio: number;
  leftRatio: number;
}

export interface FlowerPose {
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export const STUDIO_WRAP_INSETS: WrapInsets = {
  topPx: 16,
  rightRatio: 0.1,
  bottomRatio: 0.08,
  leftRatio: 0.1,
};

export const REVEAL_WRAP_INSETS: WrapInsets = {
  topPx: 12,
  rightRatio: 0.08,
  bottomRatio: 0.07,
  leftRatio: 0.08,
};

const FLOWER_ART_INSETS = {
  left: 0.16,
  right: 0.84,
  top: 0.05,
  bottom: 0.96,
};

export const FLOWER_COMPOSITION_BOUNDS: CompositionBounds = {
  minX: 28,
  maxX: 72,
  minY: 24,
  maxY: 68,
};

export const DECORATION_COMPOSITION_BOUNDS: CompositionBounds = {
  minX: 22,
  maxX: 78,
  minY: 18,
  maxY: 76,
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function clampToBounds(x: number, y: number, bounds: CompositionBounds): { x: number; y: number } {
  return {
    x: clamp(x, bounds.minX, bounds.maxX),
    y: clamp(y, bounds.minY, bounds.maxY),
  };
}

export function fitArrangement<T extends PositionedItem>(items: T[], bounds: CompositionBounds): T[] {
  if (items.length === 0) return items;

  const allInside = items.every(
    (item) => item.x >= bounds.minX && item.x <= bounds.maxX && item.y >= bounds.minY && item.y <= bounds.maxY
  );
  if (allInside) return items;

  const xs = items.map((item) => item.x);
  const ys = items.map((item) => item.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const width = Math.max(0.001, maxX - minX);
  const height = Math.max(0.001, maxY - minY);
  const boundWidth = bounds.maxX - bounds.minX;
  const boundHeight = bounds.maxY - bounds.minY;
  const scale = Math.min(1, boundWidth / width, boundHeight / height);
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;

  const scaled = items.map((item) => ({
    ...item,
    x: centerX + (item.x - centerX) * scale,
    y: centerY + (item.y - centerY) * scale,
  }));

  const scaledMinX = Math.min(...scaled.map((item) => item.x));
  const scaledMaxX = Math.max(...scaled.map((item) => item.x));
  const scaledMinY = Math.min(...scaled.map((item) => item.y));
  const scaledMaxY = Math.max(...scaled.map((item) => item.y));

  let dx = 0;
  let dy = 0;
  if (scaledMinX < bounds.minX) dx = bounds.minX - scaledMinX;
  if (scaledMaxX + dx > bounds.maxX) dx = bounds.maxX - scaledMaxX;
  if (scaledMinY < bounds.minY) dy = bounds.minY - scaledMinY;
  if (scaledMaxY + dy > bounds.maxY) dy = bounds.maxY - scaledMaxY;

  return scaled.map((item) => {
    const next = clampToBounds(item.x + dx, item.y + dy, bounds);
    return { ...item, x: next.x, y: next.y };
  });
}

export function arrangementChanged<T extends PositionedItem>(before: T[], after: T[]): boolean {
  if (before.length !== after.length) return true;
  return before.some((item, index) => item.x !== after[index]?.x || item.y !== after[index]?.y);
}

export function flowerSvgSize(canvasWidth: number): { width: number; height: number } {
  const width = Math.min(132, Math.max(1, canvasWidth * 0.28));
  return { width, height: width * 1.34 };
}

function flowerPaintedHalfExtents(scale: number, rotation: number, canvasWidth: number): { halfW: number; halfH: number } {
  const svg = flowerSvgSize(canvasWidth);
  const artWidth = svg.width * (FLOWER_ART_INSETS.right - FLOWER_ART_INSETS.left) * scale;
  const artHeight = svg.height * (FLOWER_ART_INSETS.bottom - FLOWER_ART_INSETS.top) * scale;
  const radians = (rotation * Math.PI) / 180;
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));
  return {
    halfW: cos * (artWidth / 2) + sin * (artHeight / 2),
    halfH: sin * (artWidth / 2) + cos * (artHeight / 2),
  };
}

export function flowerArtworkFitsWrap(
  flower: FlowerPose,
  canvas: CanvasSize,
  insets: WrapInsets = STUDIO_WRAP_INSETS
): boolean {
  if (canvas.width <= 0 || canvas.height <= 0) return true;
  const { halfW, halfH } = flowerPaintedHalfExtents(flower.scale, flower.rotation, canvas.width);
  const cx = (flower.x / 100) * canvas.width;
  const cy = (flower.y / 100) * canvas.height;
  const wrapLeft = canvas.width * insets.leftRatio;
  const wrapRight = canvas.width * (1 - insets.rightRatio);
  const wrapTop = insets.topPx;
  const wrapBottom = canvas.height * (1 - insets.bottomRatio);
  return (
    cx - halfW >= wrapLeft - 0.75 &&
    cx + halfW <= wrapRight + 0.75 &&
    cy - halfH >= wrapTop - 0.75 &&
    cy + halfH <= wrapBottom + 0.75
  );
}

export function constrainFlowerToWrap(
  flower: FlowerPose,
  canvas: CanvasSize,
  insets: WrapInsets = STUDIO_WRAP_INSETS
): { x: number; y: number } {
  const centered = clampToBounds(flower.x, flower.y, FLOWER_COMPOSITION_BOUNDS);
  if (canvas.width <= 0 || canvas.height <= 0) return centered;

  const { halfW, halfH } = flowerPaintedHalfExtents(flower.scale, flower.rotation, canvas.width);
  const wrapLeft = canvas.width * insets.leftRatio;
  const wrapRight = canvas.width * (1 - insets.rightRatio);
  const wrapTop = insets.topPx;
  const wrapBottom = canvas.height * (1 - insets.bottomRatio);
  const minCx = wrapLeft + halfW;
  const maxCx = wrapRight - halfW;
  const minCy = wrapTop + halfH;
  const maxCy = wrapBottom - halfH;

  let cx = (centered.x / 100) * canvas.width;
  let cy = (centered.y / 100) * canvas.height;
  cx = minCx > maxCx ? (wrapLeft + wrapRight) / 2 : Math.min(maxCx, Math.max(minCx, cx));
  cy = minCy > maxCy ? (wrapTop + wrapBottom) / 2 : Math.min(maxCy, Math.max(minCy, cy));

  return {
    x: (cx / canvas.width) * 100,
    y: (cy / canvas.height) * 100,
  };
}
