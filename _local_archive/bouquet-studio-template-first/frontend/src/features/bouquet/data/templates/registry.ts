import type { BouquetTemplate, BouquetTemplateId, TemplateBloom, TemplateFoliage } from './types';

function bloom(
  id: string,
  kind: TemplateBloom['kind'],
  role: TemplateBloom['role'],
  x: number,
  y: number,
  scale: number,
  rotation: number,
  layer: TemplateBloom['layer'],
  colorKey?: string
): TemplateBloom {
  return { id, kind, role, x, y, scale, rotation, layer, colorKey };
}

function leaf(
  id: string,
  x: number,
  y: number,
  scale: number,
  rotation: number,
  layer: TemplateFoliage['layer']
): TemplateFoliage {
  return { id, x, y, scale, rotation, layer };
}

export const BOUQUET_TEMPLATES: BouquetTemplate[] = [
  {
    id: 'sunshine',
    version: 1,
    name: 'Sunshine',
    description: 'Golden sunflowers gathered for a warm, cheerful gift.',
    accent: '#E8A317',
    blooms: [
      bloom('sun-1', 'sunflower', 'focal', 200, 168, 1.18, -3, 'front'),
      bloom('sun-2', 'sunflower', 'secondary', 146, 198, 1.02, -16, 'front'),
      bloom('sun-3', 'sunflower', 'secondary', 254, 194, 1.04, 15, 'front'),
      bloom('sun-4', 'sunflower', 'secondary', 174, 138, 0.92, -10, 'back'),
      bloom('sun-5', 'sunflower', 'secondary', 228, 134, 0.9, 11, 'back'),
      bloom('sun-6', 'sunflower', 'filler', 200, 214, 0.86, 4, 'front'),
    ],
    foliage: [
      leaf('sun-leaf-1', 118, 278, 1.15, -32, 'back'),
      leaf('sun-leaf-2', 282, 276, 1.12, 30, 'back'),
      leaf('sun-leaf-3', 162, 292, 0.96, -14, 'front'),
      leaf('sun-leaf-4', 240, 290, 0.94, 16, 'front'),
    ],
    allowedFlowerColors: [],
    allowedWrappingIds: ['ivory-parchment', 'natural-kraft', 'gold-cream'],
    allowedRibbonIds: ['burgundy-satin', 'antique-gold', 'sage-velvet'],
    allowedTagStyles: ['antique-label', 'botanical-card', 'midnight-scroll'],
    defaults: {
      flowerColor: 'sunflower',
      wrappingId: 'ivory-parchment',
      ribbonId: 'antique-gold',
      tagStyle: 'antique-label',
    },
  },
  {
    id: 'forever-roses',
    version: 1,
    name: 'Forever Roses',
    description: 'A rounded dome of roses, classic and lasting.',
    accent: '#C4454A',
    blooms: [
      bloom('rose-1', 'rose', 'focal', 200, 156, 1.12, -2, 'front'),
      bloom('rose-2', 'rose', 'secondary', 158, 178, 1.02, -14, 'front'),
      bloom('rose-3', 'rose', 'secondary', 242, 176, 1.04, 13, 'front'),
      bloom('rose-4', 'rose', 'secondary', 176, 132, 0.94, -8, 'back'),
      bloom('rose-5', 'rose', 'secondary', 226, 130, 0.92, 9, 'back'),
      bloom('rose-6', 'rose', 'secondary', 132, 206, 0.9, -22, 'front'),
      bloom('rose-7', 'rose', 'secondary', 268, 204, 0.9, 20, 'front'),
      bloom('rose-8', 'rose', 'filler', 188, 198, 0.88, -4, 'front'),
      bloom('rose-9', 'rose', 'filler', 214, 200, 0.86, 6, 'front'),
      bloom('rose-10', 'rose', 'filler', 150, 148, 0.8, -18, 'back'),
      bloom('rose-11', 'rose', 'filler', 252, 146, 0.8, 17, 'back'),
    ],
    foliage: [
      leaf('rose-leaf-1', 116, 276, 1.12, -34, 'back'),
      leaf('rose-leaf-2', 284, 274, 1.1, 32, 'back'),
      leaf('rose-leaf-3', 164, 290, 0.94, -12, 'front'),
      leaf('rose-leaf-4', 238, 288, 0.92, 14, 'front'),
    ],
    allowedFlowerColors: ['pink', 'red', 'white', 'peach', 'lavender', 'burgundy'],
    allowedWrappingIds: ['blush-tissue', 'ivory-parchment', 'midnight-teal'],
    allowedRibbonIds: ['burgundy-satin', 'ivory-silk', 'antique-gold', 'blush-satin'],
    allowedTagStyles: ['antique-label', 'botanical-card', 'midnight-scroll'],
    defaults: {
      flowerColor: 'red',
      wrappingId: 'blush-tissue',
      ribbonId: 'burgundy-satin',
      tagStyle: 'antique-label',
    },
  },
  {
    id: 'lavender-dream',
    version: 1,
    name: 'Lavender Dream',
    description: 'Slender lavender sprigs fanned into a quiet evening bouquet.',
    accent: '#8B7BB8',
    blooms: [
      bloom('lav-1', 'lavender', 'focal', 200, 128, 1.08, -1, 'front'),
      bloom('lav-2', 'lavender', 'secondary', 176, 142, 1.02, -10, 'front'),
      bloom('lav-3', 'lavender', 'secondary', 224, 140, 1.02, 9, 'front'),
      bloom('lav-4', 'lavender', 'secondary', 154, 158, 0.96, -18, 'back'),
      bloom('lav-5', 'lavender', 'secondary', 246, 156, 0.96, 17, 'back'),
      bloom('lav-6', 'lavender', 'secondary', 188, 168, 0.94, -6, 'front'),
      bloom('lav-7', 'lavender', 'secondary', 214, 166, 0.94, 7, 'front'),
      bloom('lav-8', 'lavender', 'filler', 136, 178, 0.88, -26, 'back'),
      bloom('lav-9', 'lavender', 'filler', 264, 176, 0.88, 24, 'back'),
      bloom('lav-10', 'lavender', 'filler', 166, 188, 0.86, -14, 'front'),
      bloom('lav-11', 'lavender', 'filler', 236, 186, 0.86, 13, 'front'),
      bloom('lav-12', 'lavender', 'filler', 200, 178, 0.9, 2, 'front'),
    ],
    foliage: [
      leaf('lav-leaf-1', 124, 286, 1.0, -28, 'back'),
      leaf('lav-leaf-2', 276, 284, 1.0, 26, 'back'),
      leaf('lav-leaf-3', 180, 298, 0.86, -10, 'front'),
      leaf('lav-leaf-4', 222, 296, 0.86, 12, 'front'),
    ],
    allowedFlowerColors: ['classic-lavender', 'soft-lilac', 'deep-violet'],
    allowedWrappingIds: ['sage-linen', 'ivory-parchment', 'midnight-teal'],
    allowedRibbonIds: ['ivory-silk', 'antique-gold', 'midnight-teal'],
    allowedTagStyles: ['antique-label', 'botanical-card', 'midnight-scroll'],
    defaults: {
      flowerColor: 'classic-lavender',
      wrappingId: 'sage-linen',
      ribbonId: 'ivory-silk',
      tagStyle: 'botanical-card',
    },
  },
  {
    id: 'pure-bloom',
    version: 1,
    name: 'Pure Bloom',
    description: 'An airy gathering of white roses, ranunculus, and lisianthus.',
    accent: '#F6F0E4',
    blooms: [
      bloom('pure-1', 'white-rose', 'focal', 200, 158, 1.1, -2, 'front'),
      bloom('pure-2', 'ranunculus', 'focal', 154, 186, 1.0, -14, 'front'),
      bloom('pure-3', 'lisianthus', 'focal', 246, 182, 1.02, 12, 'front'),
      bloom('pure-4', 'white-rose', 'secondary', 176, 132, 0.9, -8, 'back'),
      bloom('pure-5', 'ranunculus', 'secondary', 226, 128, 0.88, 9, 'back'),
      bloom('pure-6', 'lisianthus', 'secondary', 188, 198, 0.86, -4, 'front'),
      bloom('pure-7', 'babys-breath', 'filler', 132, 168, 0.92, -20, 'back'),
      bloom('pure-8', 'babys-breath', 'filler', 268, 166, 0.9, 18, 'back'),
      bloom('pure-9', 'babys-breath', 'filler', 200, 214, 0.84, 3, 'front'),
    ],
    foliage: [
      leaf('pure-leaf-1', 120, 280, 1.04, -30, 'back'),
      leaf('pure-leaf-2', 280, 278, 1.02, 28, 'back'),
      leaf('pure-leaf-3', 168, 294, 0.88, -10, 'front'),
      leaf('pure-leaf-4', 234, 292, 0.86, 12, 'front'),
    ],
    allowedFlowerColors: ['ivory', 'soft-cream'],
    allowedWrappingIds: ['ivory-parchment', 'gold-cream', 'blush-tissue'],
    allowedRibbonIds: ['ivory-silk', 'antique-gold', 'blush-satin'],
    allowedTagStyles: ['antique-label', 'botanical-card', 'midnight-scroll'],
    defaults: {
      flowerColor: 'ivory',
      wrappingId: 'ivory-parchment',
      ribbonId: 'antique-gold',
      tagStyle: 'botanical-card',
    },
  },
  {
    id: 'spring-garden',
    version: 1,
    name: 'Spring Garden',
    description: 'Three focal blooms with softer flowers and garden foliage.',
    accent: '#E8A0B0',
    blooms: [
      bloom('spr-1', 'rose', 'focal', 200, 148, 1.28, -2, 'front', 'spring-rose'),
      bloom('spr-2', 'peony', 'focal', 146, 182, 1.26, -14, 'front', 'spring-peony'),
      bloom('spr-3', 'tulip', 'focal', 254, 176, 1.24, 13, 'front', 'spring-tulip'),
      bloom('spr-4', 'rose', 'secondary', 174, 122, 0.92, -8, 'back', 'spring-rose'),
      bloom('spr-5', 'ranunculus', 'secondary', 228, 120, 0.9, 8, 'back', 'ivory'),
      bloom('spr-6', 'lisianthus', 'secondary', 186, 204, 0.9, -3, 'front', 'soft-cream'),
      bloom('spr-7', 'babys-breath', 'filler', 122, 158, 1.02, -22, 'back', 'ivory'),
      bloom('spr-8', 'babys-breath', 'filler', 278, 156, 1.0, 20, 'back', 'ivory'),
      bloom('spr-9', 'lavender', 'filler', 216, 210, 0.92, 6, 'front', 'soft-lilac'),
      bloom('spr-10', 'ranunculus', 'secondary', 168, 214, 0.86, -10, 'front', 'soft-cream'),
    ],
    foliage: [
      leaf('spr-leaf-1', 114, 278, 1.14, -32, 'back'),
      leaf('spr-leaf-2', 286, 276, 1.12, 30, 'back'),
      leaf('spr-leaf-3', 160, 292, 0.96, -12, 'front'),
      leaf('spr-leaf-4', 242, 290, 0.94, 14, 'front'),
    ],
    allowedFlowerColors: [],
    allowedWrappingIds: ['sage-linen', 'blush-tissue', 'natural-kraft'],
    allowedRibbonIds: ['blush-satin', 'sage-velvet', 'ivory-silk', 'antique-gold'],
    allowedTagStyles: ['antique-label', 'botanical-card', 'midnight-scroll'],
    defaults: {
      flowerColor: 'spring',
      wrappingId: 'sage-linen',
      ribbonId: 'blush-satin',
      tagStyle: 'botanical-card',
    },
  },
];

export const DEFAULT_TEMPLATE_ID: BouquetTemplateId = 'sunshine';

export function isBouquetTemplateId(value: string): value is BouquetTemplateId {
  return BOUQUET_TEMPLATES.some((template) => template.id === value);
}

export function getBouquetTemplate(id: string): BouquetTemplate {
  return BOUQUET_TEMPLATES.find((template) => template.id === id) ?? BOUQUET_TEMPLATES[0];
}

export function resolveTemplateDesign(
  template: BouquetTemplate,
  choice?: Partial<{
    flowerColor: string;
    wrappingId: string;
    ribbonId: string;
    tagStyle: string;
  }>
) {
  const flowerColor =
    template.allowedFlowerColors.length === 0
      ? template.defaults.flowerColor
      : template.allowedFlowerColors.includes(choice?.flowerColor ?? '')
        ? (choice?.flowerColor as string)
        : template.defaults.flowerColor;
  const wrappingId = template.allowedWrappingIds.includes(choice?.wrappingId as never)
    ? (choice?.wrappingId as (typeof template.allowedWrappingIds)[number])
    : template.defaults.wrappingId;
  const ribbonId = template.allowedRibbonIds.includes(choice?.ribbonId as never)
    ? (choice?.ribbonId as (typeof template.allowedRibbonIds)[number])
    : template.defaults.ribbonId;
  const tagStyle = template.allowedTagStyles.includes(choice?.tagStyle as never)
    ? (choice?.tagStyle as (typeof template.allowedTagStyles)[number])
    : template.defaults.tagStyle;
  return { flowerColor, wrappingId, ribbonId, tagStyle };
}
