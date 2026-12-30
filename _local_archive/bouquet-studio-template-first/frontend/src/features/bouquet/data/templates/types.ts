export type BouquetTemplateId =
  | 'sunshine'
  | 'forever-roses'
  | 'lavender-dream'
  | 'pure-bloom'
  | 'spring-garden';

export type BloomKind =
  | 'sunflower'
  | 'rose'
  | 'lavender'
  | 'white-rose'
  | 'ranunculus'
  | 'lisianthus'
  | 'babys-breath'
  | 'peony'
  | 'tulip';

export type BloomRole = 'focal' | 'secondary' | 'filler';

export type TagStyle = 'antique-label' | 'botanical-card' | 'midnight-scroll';

export type WrappingId =
  | 'ivory-parchment'
  | 'natural-kraft'
  | 'midnight-teal'
  | 'sage-linen'
  | 'blush-tissue'
  | 'gold-cream';

export type RibbonId =
  | 'burgundy-satin'
  | 'antique-gold'
  | 'ivory-silk'
  | 'sage-velvet'
  | 'blush-satin'
  | 'midnight-teal';

export interface ColorPalette {
  shadow: string;
  base: string;
  highlight: string;
  edge: string;
}

export interface TemplateBloom {
  id: string;
  kind: BloomKind;
  role: BloomRole;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  layer: 'back' | 'front';
  colorKey?: string;
}

export interface TemplateFoliage {
  id: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  layer: 'back' | 'front';
}

export interface WrappingStyle {
  id: WrappingId;
  name: string;
  paper: string;
  paperDeep: string;
  edge: string;
  tieX: number;
  tieY: number;
  waistWidth: number;
}

export interface RibbonStyle {
  id: RibbonId;
  name: string;
  palette: ColorPalette;
}

export interface BouquetTemplate {
  id: BouquetTemplateId;
  version: 1;
  name: string;
  description: string;
  accent: string;
  blooms: TemplateBloom[];
  foliage: TemplateFoliage[];
  allowedFlowerColors: string[];
  allowedWrappingIds: WrappingId[];
  allowedRibbonIds: RibbonId[];
  allowedTagStyles: TagStyle[];
  defaults: {
    flowerColor: string;
    wrappingId: WrappingId;
    ribbonId: RibbonId;
    tagStyle: TagStyle;
  };
}

export interface TemplateDesignChoice {
  flowerColor: string;
  wrappingId: WrappingId;
  ribbonId: RibbonId;
  tagStyle: TagStyle;
}
