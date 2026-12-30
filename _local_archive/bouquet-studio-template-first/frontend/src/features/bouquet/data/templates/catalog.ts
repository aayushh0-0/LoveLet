import type { ColorPalette, RibbonStyle, TagStyle, WrappingStyle } from './types';

export const FLOWER_PALETTES: Record<string, ColorPalette> = {
  sunflower: { shadow: '#B86A12', base: '#E8A317', highlight: '#F6D56A', edge: '#8A4E0C' },
  'sunflower-center': { shadow: '#3A2412', base: '#5A3418', highlight: '#8A5A2A', edge: '#24160C' },
  pink: { shadow: '#C46A7A', base: '#E39AAB', highlight: '#F7D0DA', edge: '#8E4454' },
  red: { shadow: '#7A1C24', base: '#C4454A', highlight: '#E88A8E', edge: '#4E1016' },
  white: { shadow: '#D0C4B4', base: '#F7F1E6', highlight: '#FFFCF6', edge: '#8E8172' },
  peach: { shadow: '#D4896A', base: '#F0B89A', highlight: '#FBE0D0', edge: '#A86448' },
  lavender: { shadow: '#6E5A9A', base: '#A894D0', highlight: '#D9D0EE', edge: '#4A3A72' },
  burgundy: { shadow: '#4A1018', base: '#741B20', highlight: '#A84850', edge: '#2C0A0E' },
  'classic-lavender': { shadow: '#6A5894', base: '#8B7BB8', highlight: '#C9BBE4', edge: '#46386A' },
  'soft-lilac': { shadow: '#8A78B0', base: '#C4B4E0', highlight: '#E8E0F4', edge: '#6A5A90' },
  'deep-violet': { shadow: '#3E2A68', base: '#5C448C', highlight: '#8A74B4', edge: '#281844' },
  ivory: { shadow: '#CDBFAE', base: '#F4EEE3', highlight: '#FFFDF8', edge: '#8F8170' },
  'soft-cream': { shadow: '#D4C2A0', base: '#F3E6C8', highlight: '#FBF4E4', edge: '#9A8460' },
  'spring-rose': { shadow: '#C46A7A', base: '#E8A0B0', highlight: '#F8D4DC', edge: '#8E4454' },
  'spring-peony': { shadow: '#D48A9A', base: '#F0B8C4', highlight: '#FBE4EA', edge: '#A86878' },
  'spring-tulip': { shadow: '#C9A05A', base: '#F0D48A', highlight: '#FBEBC0', edge: '#A07A38' },
  foliage: { shadow: '#1E4A32', base: '#2F6B45', highlight: '#6AA06A', edge: '#163624' },
};

export const WRAPPING_STYLES: WrappingStyle[] = [
  {
    id: 'ivory-parchment',
    name: 'Ivory parchment',
    paper: '#F4E6CC',
    paperDeep: '#E2CBA4',
    edge: '#C9A86A',
    tieX: 200,
    tieY: 356,
    waistWidth: 86,
  },
  {
    id: 'natural-kraft',
    name: 'Natural kraft',
    paper: '#C9A36A',
    paperDeep: '#A67C45',
    edge: '#7A5A30',
    tieX: 200,
    tieY: 358,
    waistWidth: 88,
  },
  {
    id: 'midnight-teal',
    name: 'Midnight teal silk',
    paper: '#14383C',
    paperDeep: '#0C2428',
    edge: '#C9A86A',
    tieX: 200,
    tieY: 354,
    waistWidth: 84,
  },
  {
    id: 'sage-linen',
    name: 'Sage linen',
    paper: '#C5D2B8',
    paperDeep: '#A3B494',
    edge: '#5E7A52',
    tieX: 200,
    tieY: 357,
    waistWidth: 87,
  },
  {
    id: 'blush-tissue',
    name: 'Blush tissue',
    paper: '#F3D0D6',
    paperDeep: '#E4B4BE',
    edge: '#C46A7A',
    tieX: 200,
    tieY: 355,
    waistWidth: 85,
  },
  {
    id: 'gold-cream',
    name: 'Gold-edged cream',
    paper: '#F8EFD9',
    paperDeep: '#E7D3A8',
    edge: '#C9A86A',
    tieX: 200,
    tieY: 356,
    waistWidth: 86,
  },
];

export const RIBBON_STYLES: RibbonStyle[] = [
  { id: 'burgundy-satin', name: 'Burgundy satin', palette: { shadow: '#4A1018', base: '#741B20', highlight: '#A84850', edge: '#2C0A0E' } },
  { id: 'antique-gold', name: 'Antique gold', palette: { shadow: '#8A6A32', base: '#C9A86A', highlight: '#E8D7A8', edge: '#6A5020' } },
  { id: 'ivory-silk', name: 'Ivory silk', palette: { shadow: '#B7AA98', base: '#EFE6D6', highlight: '#FFFDF8', edge: '#7A6C5A' } },
  { id: 'sage-velvet', name: 'Sage velvet', palette: { shadow: '#2F4A32', base: '#5E7A52', highlight: '#8AAA78', edge: '#1E3422' } },
  { id: 'blush-satin', name: 'Blush satin', palette: { shadow: '#A85A6A', base: '#E39AAB', highlight: '#F7D0DA', edge: '#7A3A4A' } },
  { id: 'midnight-teal', name: 'Midnight teal', palette: { shadow: '#0C2428', base: '#1F5558', highlight: '#3E7A7C', edge: '#08181A' } },
];

export const TAG_STYLES: { id: TagStyle; name: string }[] = [
  { id: 'antique-label', name: 'Antique Label' },
  { id: 'botanical-card', name: 'Botanical Card' },
  { id: 'midnight-scroll', name: 'Midnight Scroll' },
];

export function getWrappingStyle(id: string): WrappingStyle {
  return WRAPPING_STYLES.find((style) => style.id === id) ?? WRAPPING_STYLES[0];
}

export function getRibbonStyle(id: string): RibbonStyle {
  return RIBBON_STYLES.find((style) => style.id === id) ?? RIBBON_STYLES[0];
}

export function getFlowerPalette(colorKey: string): ColorPalette {
  return FLOWER_PALETTES[colorKey] ?? FLOWER_PALETTES.red;
}
