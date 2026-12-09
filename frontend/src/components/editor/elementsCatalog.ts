export type ElementCategoryId =
  | 'all'
  | 'teddies'
  | 'botanical'
  | 'stamps_seals'
  | 'decorations'
  | 'other';

export interface DecorativeElementAsset {
  id: string;
  name: string;
  category: Exclude<ElementCategoryId, 'all'>;
  assetPath: string;
  naturalWidth: number;
  naturalHeight: number;
  defaultWidthPct: number;
  keywords: string[];
}

export const DECORATIVE_ELEMENT_CATEGORIES: Array<{
  id: ElementCategoryId;
  label: string;
}> = [
  { id: 'all', label: 'All' },
  { id: 'teddies', label: 'Teddy Bears' },
  { id: 'botanical', label: 'Botanical' },
  { id: 'stamps_seals', label: 'Stamps & Seals' },
  { id: 'decorations', label: 'Decorative Accents' },
];

export const DECORATIVE_ELEMENTS_CATALOG: DecorativeElementAsset[] = [
  {
    id: 'teddy-heart-hug',
    name: 'Teddy Heart Hug',
    category: 'teddies',
    assetPath: '/assets/elements/teddies/teddy-heart-hug.png',
    naturalWidth: 267,
    naturalHeight: 306,
    defaultWidthPct: 21,
    keywords: ['bear', 'plush', 'heart', 'cute', 'hug'],
  },
  {
    id: 'teddy-flower-bouquet',
    name: 'Teddy Flower Bouquet',
    category: 'teddies',
    assetPath: '/assets/elements/teddies/teddy-flower-bouquet.png',
    naturalWidth: 282,
    naturalHeight: 303,
    defaultWidthPct: 22,
    keywords: ['bear', 'plush', 'flowers', 'gift', 'bouquet'],
  },
  {
    id: 'teddy-burgundy-scarf',
    name: 'Teddy Burgundy Scarf',
    category: 'teddies',
    assetPath: '/assets/elements/teddies/teddy-burgundy-scarf.png',
    naturalWidth: 287,
    naturalHeight: 300,
    defaultWidthPct: 22,
    keywords: ['bear', 'cozy', 'scarf', 'winter', 'burgundy'],
  },
  {
    id: 'teddy-reading-book',
    name: 'Teddy Reading Book',
    category: 'teddies',
    assetPath: '/assets/elements/teddies/teddy-reading-book.png',
    naturalWidth: 260,
    naturalHeight: 312,
    defaultWidthPct: 20,
    keywords: ['bear', 'book', 'reading', 'diary', 'study'],
  },
  {
    id: 'rose-bouquet-with-bow',
    name: 'Rose Bouquet With Bow',
    category: 'botanical',
    assetPath: '/assets/elements/botanical/rose-bouquet-with-bow.png',
    naturalWidth: 293,
    naturalHeight: 308,
    defaultWidthPct: 23,
    keywords: ['roses', 'floral', 'ribbon', 'romantic'],
  },
  {
    id: 'eucalyptus-floral-sprig',
    name: 'Eucalyptus Floral Sprig',
    category: 'botanical',
    assetPath: '/assets/elements/botanical/eucalyptus-floral-sprig.png',
    naturalWidth: 315,
    naturalHeight: 306,
    defaultWidthPct: 23,
    keywords: ['leaves', 'sage', 'greenery', 'sprig'],
  },
  {
    id: 'cherry-blossom-branch',
    name: 'Cherry Blossom Branch',
    category: 'botanical',
    assetPath: '/assets/elements/botanical/cherry-blossom-branch.png',
    naturalWidth: 295,
    naturalHeight: 295,
    defaultWidthPct: 23,
    keywords: ['sakura', 'pink', 'flower', 'spring'],
  },
  {
    id: 'babys-breath-bouquet',
    name: 'Babys Breath Bouquet',
    category: 'botanical',
    assetPath: '/assets/elements/botanical/babys-breath-bouquet.png',
    naturalWidth: 282,
    naturalHeight: 306,
    defaultWidthPct: 22,
    keywords: ['white', 'flowers', 'delicate', 'bouquet'],
  },
  {
    id: 'rose-postage-stamp',
    name: 'Rose Postage Stamp',
    category: 'stamps_seals',
    assetPath: '/assets/elements/stamps_seals/rose-postage-stamp.png',
    naturalWidth: 265,
    naturalHeight: 313,
    defaultWidthPct: 16,
    keywords: ['postage', 'mail', 'vintage', 'rose', 'stamp'],
  },
  {
    id: 'butterfly-postage-stamp',
    name: 'Butterfly Postage Stamp',
    category: 'stamps_seals',
    assetPath: '/assets/elements/stamps_seals/butterfly-postage-stamp.png',
    naturalWidth: 294,
    naturalHeight: 310,
    defaultWidthPct: 17,
    keywords: ['postage', 'mail', 'vintage', 'butterfly', 'stamp'],
  },
  {
    id: 'rose-wax-seal',
    name: 'Rose Wax Seal',
    category: 'stamps_seals',
    assetPath: '/assets/elements/stamps_seals/rose-wax-seal.png',
    naturalWidth: 291,
    naturalHeight: 286,
    defaultWidthPct: 15,
    keywords: ['wax', 'seal', 'burgundy', 'rose', 'emblem'],
  },
  {
    id: 'gold-botanical-wax-seal',
    name: 'Gold Botanical Wax Seal',
    category: 'stamps_seals',
    assetPath: '/assets/elements/stamps_seals/gold-botanical-wax-seal.png',
    naturalWidth: 277,
    naturalHeight: 275,
    defaultWidthPct: 15,
    keywords: ['wax', 'seal', 'gold', 'botanical', 'antique'],
  },
  {
    id: 'burgundy-satin-bow',
    name: 'Burgundy Satin Bow',
    category: 'decorations',
    assetPath: '/assets/elements/decorations/burgundy-satin-bow.png',
    naturalWidth: 308,
    naturalHeight: 302,
    defaultWidthPct: 21,
    keywords: ['ribbon', 'bow', 'crimson', 'satin'],
  },
  {
    id: 'cream-lace-bow',
    name: 'Cream Lace Bow',
    category: 'decorations',
    assetPath: '/assets/elements/decorations/cream-lace-bow.png',
    naturalWidth: 303,
    naturalHeight: 302,
    defaultWidthPct: 21,
    keywords: ['ribbon', 'bow', 'lace', 'ivory', 'cream'],
  },
  {
    id: 'blush-butterfly',
    name: 'Blush Butterfly',
    category: 'decorations',
    assetPath: '/assets/elements/decorations/blush-butterfly.png',
    naturalWidth: 321,
    naturalHeight: 267,
    defaultWidthPct: 17,
    keywords: ['butterfly', 'pink', 'blush', 'wing'],
  },
  {
    id: 'rose-washi-tape',
    name: 'Rose Washi Tape',
    category: 'decorations',
    assetPath: '/assets/elements/decorations/rose-washi-tape.png',
    naturalWidth: 316,
    naturalHeight: 196,
    defaultWidthPct: 24,
    keywords: ['tape', 'washi', 'floral', 'rose', 'scrapbook'],
  },
];

export const STICKER_MIN_WIDTH_PCT = 8;
export const STICKER_MAX_WIDTH_PCT = 62;
export const REFERENCE_SHEET_ASPECT = 680 / 760;

export function findDecorativeAsset(stickerId?: string, url?: string): DecorativeElementAsset | undefined {
  if (stickerId) {
    const byId = DECORATIVE_ELEMENTS_CATALOG.find((item) => item.id === stickerId);
    if (byId) return byId;
  }
  if (url) {
    return DECORATIVE_ELEMENTS_CATALOG.find((item) => item.assetPath === url);
  }
  return undefined;
}

/**
 * Estimates height percentage of a sticker relative to the letter sheet container
 * while strictly preserving the asset's natural aspect ratio.
 */
export function estimateStickerHeightPct(
  widthPct: number,
  aspectRatioHW: number,
  containerAspectWH = REFERENCE_SHEET_ASPECT
): number {
  const heightPct = widthPct * aspectRatioHW * containerAspectWH;
  return Math.max(4, Math.min(92, heightPct));
}

/**
 * Clamps sticker width and coordinates while allowing freeform overflow beyond
 * letter boundaries (at least 25% of the element remains on the sheet so it
 * can never be completely lost out of bounds).
 */
export function clampStickerBounds(params: {
  x: number;
  y: number;
  width: number;
  aspectRatioHW: number;
  containerAspectWH?: number;
}): { x: number; y: number; width: number; height: number } {
  const safeWidthInput = Number.isFinite(params.width) ? params.width : STICKER_MIN_WIDTH_PCT;
  const clampedWidth = Math.max(STICKER_MIN_WIDTH_PCT, Math.min(STICKER_MAX_WIDTH_PCT, safeWidthInput));
  const computedHeight = estimateStickerHeightPct(
    clampedWidth,
    params.aspectRatioHW,
    params.containerAspectWH ?? REFERENCE_SHEET_ASPECT
  );

  // Keep at least 25% of the element's width & height overlapping the page canvas
  const minX = -(clampedWidth * 0.75);
  const maxX = 100 - clampedWidth * 0.25;
  const minY = -(computedHeight * 0.75);
  const maxY = 100 - computedHeight * 0.25;

  const safeX = Number.isFinite(params.x) ? params.x : 50 - clampedWidth / 2;
  const safeY = Number.isFinite(params.y) ? params.y : 42;

  return {
    x: Number(Math.max(minX, Math.min(maxX, safeX)).toFixed(2)),
    y: Number(Math.max(minY, Math.min(maxY, safeY)).toFixed(2)),
    width: Number(clampedWidth.toFixed(2)),
    height: Number(computedHeight.toFixed(2)),
  };
}

export function normalizeRotationDegrees(deg: number): number {
  let normalized = ((deg + 180) % 360 + 360) % 360 - 180;
  if (normalized === -180) normalized = 180;
  return Math.round(normalized);
}
