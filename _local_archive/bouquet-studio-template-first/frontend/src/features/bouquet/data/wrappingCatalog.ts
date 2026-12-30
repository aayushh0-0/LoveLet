export type BouquetWrappingId =
  | 'parchment-wrap'
  | 'blush-pink'
  | 'vintage-floral'
  | 'burgundy-elegance'
  | 'sage-botanical'
  | 'cream-gold';

export type RibbonFinish = 'satin' | 'velvet';
export type BowStyle = 'classic' | 'double' | 'trailing';
export type BouquetDecorationType =
  | 'babys-breath'
  | 'botanical-leaf'
  | 'tiny-star'
  | 'heart'
  | 'gold-accent'
  | 'gift-tag';

export interface WrappingStyle {
  id: BouquetWrappingId;
  name: string;
  paper: string;
  paperDeep: string;
  ink: string;
  accent: string;
  pattern: 'plain' | 'dots' | 'floral' | 'damask' | 'leaves' | 'lattice';
}

export const WRAPPING_STYLES: WrappingStyle[] = [
  {
    id: 'parchment-wrap',
    name: 'Classic parchment',
    paper: '#F4E4C8',
    paperDeep: '#E2CBA4',
    ink: '#5A4033',
    accent: '#C5A16A',
    pattern: 'plain',
  },
  {
    id: 'blush-pink',
    name: 'Blush pink',
    paper: '#F6D5DC',
    paperDeep: '#E8B7C2',
    ink: '#7A3140',
    accent: '#C45C74',
    pattern: 'dots',
  },
  {
    id: 'vintage-floral',
    name: 'Vintage floral',
    paper: '#F3E6CF',
    paperDeep: '#E4D0AE',
    ink: '#6A3B32',
    accent: '#B76E79',
    pattern: 'floral',
  },
  {
    id: 'burgundy-elegance',
    name: 'Burgundy elegance',
    paper: '#6E1C24',
    paperDeep: '#4E1218',
    ink: '#F8E8D0',
    accent: '#C9A86A',
    pattern: 'damask',
  },
  {
    id: 'sage-botanical',
    name: 'Sage botanical',
    paper: '#D5E0CC',
    paperDeep: '#B7C7AE',
    ink: '#2F4A32',
    accent: '#5E7A52',
    pattern: 'leaves',
  },
  {
    id: 'cream-gold',
    name: 'Cream and antique gold',
    paper: '#F8EFD9',
    paperDeep: '#E7D3A8',
    ink: '#6A4A22',
    accent: '#C9A86A',
    pattern: 'lattice',
  },
];

export const RIBBON_STYLES = [
  { id: 'satin-bow', name: 'Satin bow', finish: 'satin' as RibbonFinish },
  { id: 'velvet-bow', name: 'Velvet bow', finish: 'velvet' as RibbonFinish },
  { id: 'satin-wrap', name: 'Satin wrap', finish: 'satin' as RibbonFinish },
  { id: 'trailing-sash', name: 'Trailing sash', finish: 'satin' as RibbonFinish },
];

export const BOW_STYLES: { id: BowStyle; name: string }[] = [
  { id: 'classic', name: 'Classic bow' },
  { id: 'double', name: 'Double bow' },
  { id: 'trailing', name: 'Trailing bow' },
];

export const RIBBON_COLORS = ['#741B20', '#C45C74', '#C9A86A', '#F8E8D0', '#3F7A4A', '#6E5A9A'];

export const DECORATION_CATALOG: { type: BouquetDecorationType; name: string }[] = [
  { type: 'babys-breath', name: 'Gypsophila sprig' },
  { type: 'botanical-leaf', name: 'Botanical leaf' },
  { type: 'tiny-star', name: 'Tiny star' },
  { type: 'heart', name: 'Heart' },
  { type: 'gold-accent', name: 'Gold accent' },
  { type: 'gift-tag', name: 'Gift tag' },
];

export function getWrappingStyle(id: string): WrappingStyle {
  return WRAPPING_STYLES.find((style) => style.id === id) ?? WRAPPING_STYLES[0];
}
