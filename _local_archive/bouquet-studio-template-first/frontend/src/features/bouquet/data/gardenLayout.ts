export type GardenBloomKind = 'lotus' | 'star' | 'cup' | 'spray';
export type GardenBloomHue = 'cyan' | 'turquoise' | 'aqua' | 'ice';
export type GardenDepth = 'back' | 'mid' | 'front';

export interface GardenFlowerSpec {
  id: string;
  kind: GardenBloomKind;
  hue: GardenBloomHue;
  depth: GardenDepth;
  xPercent: number;
  stemHeight: number;
  scale: number;
  rotate: number;
  delayMs: number;
  swayDuration: number;
  stemBend: number;
  low?: boolean;
  hideOnMobile?: boolean;
}

export const GARDEN_FLOWERS: GardenFlowerSpec[] = [
  {
    id: 'garden-back-left',
    kind: 'spray',
    hue: 'ice',
    depth: 'back',
    xPercent: 30,
    stemHeight: 300,
    scale: 0.92,
    rotate: -12,
    delayMs: 460,
    swayDuration: 7.2,
    stemBend: -10,
  },
  {
    id: 'garden-back-right',
    kind: 'cup',
    hue: 'aqua',
    depth: 'back',
    xPercent: 70,
    stemHeight: 292,
    scale: 0.9,
    rotate: 11,
    delayMs: 520,
    swayDuration: 7.6,
    stemBend: 12,
  },
  {
    id: 'garden-mid-left',
    kind: 'lotus',
    hue: 'cyan',
    depth: 'mid',
    xPercent: 40,
    stemHeight: 368,
    scale: 1.04,
    rotate: -7,
    delayMs: 240,
    swayDuration: 6.1,
    stemBend: -7,
  },
  {
    id: 'garden-mid-right',
    kind: 'star',
    hue: 'turquoise',
    depth: 'mid',
    xPercent: 60,
    stemHeight: 360,
    scale: 1.02,
    rotate: 6,
    delayMs: 300,
    swayDuration: 6.4,
    stemBend: 8,
  },
  {
    id: 'garden-front-center',
    kind: 'star',
    hue: 'aqua',
    depth: 'front',
    xPercent: 50,
    stemHeight: 412,
    scale: 1.02,
    rotate: 1,
    delayMs: 80,
    swayDuration: 5.4,
    stemBend: 2,
  },
  {
    id: 'garden-front-left',
    kind: 'lotus',
    hue: 'cyan',
    depth: 'front',
    xPercent: 45,
    stemHeight: 318,
    scale: 0.98,
    rotate: -4,
    delayMs: 180,
    swayDuration: 5.8,
    stemBend: -5,
  },
  {
    id: 'garden-front-right',
    kind: 'spray',
    hue: 'ice',
    depth: 'front',
    xPercent: 55,
    stemHeight: 310,
    scale: 0.96,
    rotate: 5,
    delayMs: 210,
    swayDuration: 6,
    stemBend: 6,
  },
  {
    id: 'garden-low-left',
    kind: 'cup',
    hue: 'turquoise',
    depth: 'front',
    xPercent: 24,
    stemHeight: 220,
    scale: 0.86,
    rotate: -9,
    low: true,
    delayMs: 340,
    swayDuration: 6.8,
    stemBend: -11,
  },
  {
    id: 'garden-low-right',
    kind: 'lotus',
    hue: 'aqua',
    depth: 'front',
    xPercent: 76,
    stemHeight: 228,
    scale: 0.88,
    rotate: 8,
    low: true,
    delayMs: 380,
    swayDuration: 6.6,
    stemBend: 10,
  },
  {
    id: 'garden-fill-left',
    kind: 'spray',
    hue: 'ice',
    depth: 'mid',
    xPercent: 34,
    stemHeight: 270,
    scale: 0.88,
    rotate: -8,
    delayMs: 260,
    swayDuration: 6.5,
    stemBend: -9,
  },
  {
    id: 'garden-fill-right',
    kind: 'cup',
    hue: 'cyan',
    depth: 'mid',
    xPercent: 66,
    stemHeight: 264,
    scale: 0.86,
    rotate: 7,
    delayMs: 290,
    swayDuration: 6.7,
    stemBend: 9,
  },
];

export const GARDEN_HUES: Record<
  GardenBloomHue,
  { petal: string; petalDeep: string; glow: string; center: string; stem: string }
> = {
  cyan: {
    petal: '#7DF9FF',
    petalDeep: '#1EC8D4',
    glow: 'rgba(94, 239, 255, 0.55)',
    center: '#E8FFFF',
    stem: '#3DDC97',
  },
  turquoise: {
    petal: '#5EEAD4',
    petalDeep: '#0F9F96',
    glow: 'rgba(45, 212, 191, 0.52)',
    center: '#F0FDFA',
    stem: '#34D399',
  },
  aqua: {
    petal: '#67E8F9',
    petalDeep: '#0891B2',
    glow: 'rgba(34, 211, 238, 0.5)',
    center: '#ECFEFF',
    stem: '#2DD4BF',
  },
  ice: {
    petal: '#A5F3FC',
    petalDeep: '#22D3EE',
    glow: 'rgba(165, 243, 252, 0.48)',
    center: '#F8FFFF',
    stem: '#5EEAD4',
  },
};
