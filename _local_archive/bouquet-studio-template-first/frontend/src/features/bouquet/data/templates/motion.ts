export const BOUQUET_MOTION = {
  easeOut: [0.22, 1, 0.36, 1] as const,
  easeInOut: [0.45, 0.05, 0.25, 1] as const,
  entrance: {
    stemMs: 520,
    headDelayMs: 180,
    bloomMs: 780,
    petalStaggerMs: 70,
    wrapMs: 640,
    ribbonMs: 720,
    bowMs: 560,
    tagMs: 480,
  },
  idle: {
    swayMinDeg: 0.5,
    swayMaxDeg: 1.5,
    cycleMinMs: 5000,
    cycleMaxMs: 8000,
    petalDriftMs: 11000,
    lightShiftMs: 14000,
    highlightMs: 9000,
    maxPetals: 4,
  },
  response: {
    crossfadeMs: 320,
    shimmerMs: 360,
    pressMs: 140,
    stepFadeMs: 220,
  },
  reveal: {
    atmosphereMs: 700,
    bouquetMs: 900,
    bloomMs: 1400,
    wrapMs: 900,
    ribbonMs: 1000,
    particlesMs: 900,
    tagMs: 700,
    messageMs: 800,
  },
} as const;

export type BouquetMotionLevel = 'full' | 'gentle' | 'minimal';

export function hashSeed(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function seededUnit(seed: string, salt = 0): number {
  const mixed = hashSeed(`${seed}:${salt}`);
  return (mixed % 10000) / 10000;
}

export function seededRange(seed: string, min: number, max: number, salt = 0): number {
  return min + seededUnit(seed, salt) * (max - min);
}

export function bloomVariant(bloomId: string): 'front' | 'three-quarter' | 'bud' {
  const unit = seededUnit(bloomId, 3);
  if (unit > 0.86) return 'bud';
  if (unit > 0.58) return 'three-quarter';
  return 'front';
}
