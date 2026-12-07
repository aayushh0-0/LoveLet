import type { EnvironmentalEffect, FontFamilyToken, PageBackgroundConfig } from '@letters/shared';

export interface FontOption {
  value: FontFamilyToken;
  label: string;
  subtitle: string;
  previewClass: string;
  sheetTextClass: string;
}

export const STITCH_FONT_OPTIONS: FontOption[] = [
  {
    value: 'display',
    label: 'EB Garamond',
    subtitle: 'Timeless literary serif',
    previewClass: 'font-headline text-headline-md',
    sheetTextClass: 'font-serif-body text-body-lg',
  },
  {
    value: 'script',
    label: 'Dancing Script',
    subtitle: 'Romantic handwritten flow',
    previewClass: 'font-script text-script-md',
    sheetTextClass: 'font-script text-script-md',
  },
  {
    value: 'body',
    label: 'Quicksand',
    subtitle: 'Soft, airy modern note',
    previewClass: 'font-title text-title-md',
    sheetTextClass: 'font-title text-body-md',
  },
];

export interface InkOption {
  id: 'sepia' | 'forest' | 'plum';
  label: string;
  hex: string;
  swatchClass: string;
}

export const STITCH_INK_OPTIONS: InkOption[] = [
  { id: 'sepia', label: 'Sepia', hex: '#201B0F', swatchClass: 'bg-on-surface' },
  { id: 'forest', label: 'Forest', hex: '#2D5A27', swatchClass: 'bg-forest-green' },
  { id: 'plum', label: 'Plum', hex: '#3D0022', swatchClass: 'bg-on-tertiary' },
];

export interface PaperOption {
  id: 'ivory' | 'parchment' | 'butter' | 'sage';
  label: string;
  swatchClass: string;
  bgClass: string;
  config: PageBackgroundConfig;
}

export const STITCH_PAPER_OPTIONS: PaperOption[] = [
  {
    id: 'ivory',
    label: 'Ivory Cotton',
    swatchClass: 'bg-surface-container-highest',
    bgClass: 'bg-surface-container-highest',
    config: { color: '#FFFBFF', texture: 'none' },
  },
  {
    id: 'parchment',
    label: 'Parchment',
    swatchClass: 'bg-parchment',
    bgClass: 'bg-parchment',
    config: { color: '#F5E9D5', texture: 'parchment' },
  },
  {
    id: 'butter',
    label: 'Butter Cream',
    swatchClass: 'bg-butter-cream',
    bgClass: 'bg-butter-cream',
    config: { color: '#FFF6D0', texture: 'paper-dots' },
  },
  {
    id: 'sage',
    label: 'Pressed Sage',
    swatchClass: 'bg-sage',
    bgClass: 'bg-sage',
    config: { color: '#D8E3D1', texture: 'paper-dots' },
  },
];

export const STITCH_WAX_SEAL_OPTIONS = [
  { id: 'gold', label: 'Gold', color: '#C9A86A', swatchClass: 'bg-antique-gold' },
  { id: 'pink', label: 'Rose Pink', color: '#FF3EA5', swatchClass: 'bg-hot-pink' },
  { id: 'green', label: 'Forest', color: '#2D5A27', swatchClass: 'bg-forest-green' },
] as const;

export const STITCH_EFFECT_OPTIONS: Array<{ value: EnvironmentalEffect; label: string }> = [
  { value: 'both', label: 'Petals & Leaves' },
  { value: 'petals', label: 'Cherry Blossoms' },
  { value: 'maple', label: 'Maple Leaves' },
  { value: 'none', label: 'None' },
];

export function resolvePaperLabel(color: string): string {
  const match = STITCH_PAPER_OPTIONS.find(
    (opt) => opt.config.color.toLowerCase() === color.toLowerCase()
  );
  if (match) return match.label;
  if (color.toLowerCase() === '#fff9e8') return 'Butter Cream';
  return 'Custom Stationery';
}

export function resolveFontOption(fontFamily: FontFamilyToken): FontOption {
  return STITCH_FONT_OPTIONS.find((opt) => opt.value === fontFamily) ?? STITCH_FONT_OPTIONS[0];
}

export function toRomanNumeral(num: number): string {
  const map: Array<[number, string]> = [
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let n = Math.max(1, num);
  let out = '';
  for (const [value, symbol] of map) {
    while (n >= value) {
      out += symbol;
      n -= value;
    }
  }
  return out;
}
