import type {
  EnvironmentalEffect,
  FontFamilyToken,
  PageBackgroundConfig,
  TemplateId,
} from '@letters/shared';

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
    subtitle: 'Heirloom literary serif',
    previewClass: 'font-headline text-headline-md',
    sheetTextClass: 'font-serif-body text-body-lg',
  },
  {
    value: 'script',
    label: 'Dancing Script',
    subtitle: 'Handwritten cursive ink',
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
  id: 'sepia' | 'burgundy' | 'forest' | 'plum';
  label: string;
  hex: string;
  swatchClass: string;
}

export const STITCH_INK_OPTIONS: InkOption[] = [
  { id: 'sepia', label: 'Sepia', hex: '#201B0F', swatchClass: 'bg-on-surface' },
  { id: 'burgundy', label: 'Burgundy', hex: '#7A1C24', swatchClass: 'bg-[#7A1C24]' },
  { id: 'forest', label: 'Forest', hex: '#2D5A27', swatchClass: 'bg-forest-green' },
  { id: 'plum', label: 'Plum', hex: '#3D0022', swatchClass: 'bg-on-tertiary' },
];

export interface PaperOption {
  id: string;
  label: string;
  swatchClass: string;
  bgClass: string;
  sheetImageUrl: string;
  config: PageBackgroundConfig;
}

export const STITCH_PAPER_OPTIONS: PaperOption[] = [
  {
    id: 'butter',
    label: 'Butter Cream',
    swatchClass: 'bg-[#FFF6D0]',
    bgClass: 'bg-butter-cream',
    sheetImageUrl: '/assets/stationery/butter-cream-2400x3360.jpg',
    config: { color: '#FFF6D0', texture: 'paper-dots' },
  },
  {
    id: 'parchment',
    label: 'Parchment',
    swatchClass: 'bg-[#F5E9D5]',
    bgClass: 'bg-parchment',
    sheetImageUrl: '/assets/stationery/parchment-2400x3360.jpg',
    config: { color: '#F5E9D5', texture: 'parchment' },
  },
  {
    id: 'cream-parchment',
    label: 'Golden Cream',
    swatchClass: 'bg-[#F8ECD6]',
    bgClass: 'bg-[#F8ECD6]',
    sheetImageUrl: '/assets/stationery/golden-elegance-2400x3360.jpg',
    config: { color: '#F8ECD6', texture: 'parchment' },
  },
  {
    id: 'aged',
    label: 'Vintage Sepia',
    swatchClass: 'bg-[#EEDAC0]',
    bgClass: 'bg-[#EEDAC0]',
    sheetImageUrl: '/assets/stationery/vintage-diary-2400x3360.jpg',
    config: { color: '#EEDAC0', texture: 'parchment' },
  },
  {
    id: 'blush',
    label: 'Blossom Blush',
    swatchClass: 'bg-[#FBEAEF]',
    bgClass: 'bg-[#FBEAEF]',
    sheetImageUrl: '/assets/stationery/blossom-letter-2400x3360.jpg',
    config: { color: '#FBEAEF', texture: 'paper-dots' },
  },
  {
    id: 'sage',
    label: 'Pressed Sage',
    swatchClass: 'bg-[#D8E3D1]',
    bgClass: 'bg-sage',
    sheetImageUrl: '/assets/stationery/pressed-sage-2400x3360.jpg',
    config: { color: '#D8E3D1', texture: 'paper-dots' },
  },
  {
    id: 'botanical-linen',
    label: 'Botanical Sage',
    swatchClass: 'bg-[#E7EEDF]',
    bgClass: 'bg-[#E7EEDF]',
    sheetImageUrl: '/assets/stationery/botanical-keepsake-2400x3360.jpg',
    config: { color: '#E7EEDF', texture: 'paper-dots' },
  },
  {
    id: 'cozy-tea',
    label: 'Vintage Tea',
    swatchClass: 'bg-[#E8D3B4]',
    bgClass: 'bg-[#E8D3B4]',
    sheetImageUrl: '/assets/stationery/cozy-memories-2400x3360.jpg',
    config: { color: '#E8D3B4', texture: 'parchment' },
  },
  {
    id: 'ivory',
    label: 'Ivory Cotton',
    swatchClass: 'bg-[#FFFBFF]',
    bgClass: 'bg-surface-container-highest',
    sheetImageUrl: '/assets/stationery/ivory-cotton-2400x3360.jpg',
    config: { color: '#FFFBFF', texture: 'none' },
  },
];

export type StationeryPresetId =
  | 'birthday'
  | 'apology'
  | 'diary'
  | 'blossom'
  | 'botanical'
  | 'golden'
  | 'cozy'
  | 'minimal';

export interface StationeryPreset {
  id: StationeryPresetId;
  templateId: TemplateId;
  label: string;
  altLabel: string;
  thumbUrl: string;
  sheetImageUrl: string;
  backgroundConfig: PageBackgroundConfig;
  ribbonColor: string;
}

export const STATIONERY_PRESETS: StationeryPreset[] = [
  {
    id: 'birthday',
    templateId: 'birthday',
    label: 'Birthday Surprise',
    altLabel: 'Birthday Surprise',
    thumbUrl: '/assets/stationery/thumbs/birthday-surprise.svg',
    sheetImageUrl: '/assets/stationery/butter-cream-2400x3360.jpg',
    backgroundConfig: { color: '#FFF6D0', texture: 'paper-dots' },
    ribbonColor: '#7A1C24',
  },
  {
    id: 'apology',
    templateId: 'apology',
    label: 'Green Flag',
    altLabel: 'Heartfelt Apology',
    thumbUrl: '/assets/stationery/thumbs/green-flag.svg',
    sheetImageUrl: '/assets/stationery/pressed-sage-2400x3360.jpg',
    backgroundConfig: { color: '#D8E3D1', texture: 'paper-dots' },
    ribbonColor: '#2D5A27',
  },
  {
    id: 'diary',
    templateId: 'apology',
    label: 'Vintage Diary',
    altLabel: 'Vintage Diary',
    thumbUrl: '/assets/stationery/thumbs/vintage-diary.svg',
    sheetImageUrl: '/assets/stationery/vintage-diary-2400x3360.jpg',
    backgroundConfig: { color: '#EEDAC0', texture: 'parchment' },
    ribbonColor: '#7A1C24',
  },
  {
    id: 'blossom',
    templateId: 'birthday',
    label: 'Blossom Letter',
    altLabel: 'Blossom Letter',
    thumbUrl: '/assets/stationery/thumbs/blossom-letter.svg',
    sheetImageUrl: '/assets/stationery/blossom-letter-2400x3360.jpg',
    backgroundConfig: { color: '#FBEAEF', texture: 'paper-dots' },
    ribbonColor: '#8B253A',
  },
  {
    id: 'botanical',
    templateId: 'apology',
    label: 'Botanical Keepsake',
    altLabel: 'Botanical Keepsake',
    thumbUrl: '/assets/stationery/thumbs/botanical-keepsake.svg',
    sheetImageUrl: '/assets/stationery/botanical-keepsake-2400x3360.jpg',
    backgroundConfig: { color: '#E7EEDF', texture: 'paper-dots' },
    ribbonColor: '#3D5E38',
  },
  {
    id: 'golden',
    templateId: 'birthday',
    label: 'Golden Elegance',
    altLabel: 'Golden Elegance',
    thumbUrl: '/assets/stationery/thumbs/golden-elegance.svg',
    sheetImageUrl: '/assets/stationery/golden-elegance-2400x3360.jpg',
    backgroundConfig: { color: '#F8ECD6', texture: 'parchment' },
    ribbonColor: '#7A1C24',
  },
  {
    id: 'cozy',
    templateId: 'birthday',
    label: 'Cozy Memories',
    altLabel: 'Cozy Memories',
    thumbUrl: '/assets/stationery/thumbs/cozy-memories.svg',
    sheetImageUrl: '/assets/stationery/cozy-memories-2400x3360.jpg',
    backgroundConfig: { color: '#E8D3B4', texture: 'parchment' },
    ribbonColor: '#741B20',
  },
  {
    id: 'minimal',
    templateId: 'birthday',
    label: 'Minimal Ivory',
    altLabel: 'Minimal Ivory',
    thumbUrl: '/assets/stationery/thumbs/minimal-ivory.svg',
    sheetImageUrl: '/assets/stationery/ivory-cotton-2400x3360.jpg',
    backgroundConfig: { color: '#FFFBFF', texture: 'none' },
    ribbonColor: '#7A1C24',
  },
];

export interface WritingPromptChip {
  id: string;
  label: string;
  icon: 'heart' | 'leaf' | 'flower' | 'book';
  text: string;
}

export const WRITING_INSPIRATION_PROMPTS: WritingPromptChip[] = [
  {
    id: 'thank-you',
    label: 'Thank you',
    icon: 'heart',
    text: 'Thank you so much for your kindness and warmth—it meant more to me than words can say.',
  },
  {
    id: 'miss-you',
    label: 'I miss you',
    icon: 'leaf',
    text: 'I miss you terribly and was just thinking about the quiet afternoons we spent together.',
  },
  {
    id: 'sorry',
    label: "I'm sorry",
    icon: 'flower',
    text: "I'm truly sorry for how things unfolded. You mean the world to me, and I hope we can mend this gently.",
  },
  {
    id: 'remember',
    label: 'Remember when...',
    icon: 'book',
    text: 'Remember when we laughed until the sun went down? That memory still warms my heart every time I think of it.',
  },
];

export interface WritingAidTone {
  id: string;
  label: string;
  opening: string;
  closing: string;
}

export const WRITING_AID_TONES: WritingAidTone[] = [
  {
    id: 'warm',
    label: 'Warm & Nostalgic',
    opening:
      'The morning light reminded me of our long conversations, and I wanted to send a quiet note across the miles.',
    closing:
      'Until our paths cross again, keep this little page as a reminder of how dearly you are thought of.',
  },
  {
    id: 'poetic',
    label: 'Poetic',
    opening:
      'Like pressed petals tucked between favourite pages, every memory we share lingers softly in the quiet hours.',
    closing:
      'May the days ahead greet you gently, carrying every kindness you have so freely given.',
  },
  {
    id: 'apology',
    label: 'Heartfelt Apology',
    opening:
      'Writing this slowly so every word carries honesty—my heart has been heavy knowing I hurt someone I deeply treasure.',
    closing:
      'Whenever you are ready, I am here to listen with patience, care, and an open heart.',
  },
];

export function resolveStationeryPresetId(
  color: string,
  templateId: TemplateId
): StationeryPresetId {
  const normalized = color.toLowerCase();
  const byColor = STATIONERY_PRESETS.find(
    (p) => p.backgroundConfig.color.toLowerCase() === normalized
  );
  if (byColor) return byColor.id;
  if (templateId === 'apology' && normalized === '#f5e9d5') return 'apology';
  return templateId === 'apology' ? 'apology' : 'birthday';
}

export const STITCH_WAX_SEAL_OPTIONS = [
  { id: 'burgundy', label: 'Burgundy', color: '#7A1C24', swatchClass: 'bg-[#7A1C24]' },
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
  if (color.toLowerCase() === '#fff9e8' || color.toLowerCase() === '#fff4e2') return 'Butter Cream';
  return 'Custom Stationery';
}

export function resolveStationerySheetUrl(color: string): string {
  const normalized = color.toLowerCase();
  const match = STITCH_PAPER_OPTIONS.find(
    (opt) => opt.config.color.toLowerCase() === normalized
  );
  if (match) return match.sheetImageUrl;
  if (normalized === '#fff4e2' || normalized === '#fff9e8') {
    return '/assets/stationery/butter-cream-2400x3360.jpg';
  }
  return '/assets/stationery/parchment-2400x3360.jpg';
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
