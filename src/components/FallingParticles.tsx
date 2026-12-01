import { motion } from 'framer-motion';
import * as React from 'react';

import { useReducedMotion, useViewport } from '../hooks/useMedia';

type ParticleType = 'maple' | 'blossom';
type Depth = 'background' | 'middle' | 'foreground';

interface FallingParticlesProps {
  className?: string;
  /** Which particle types to include: 'maple', 'blossom', or both. Defaults to both. */
  particleTypes?: ('maple' | 'blossom')[];
  /** Exact particle counts per type. Overrides density-based defaults. */
  particleCount?: { leaves: number; blossoms: number };
  /** Density multiplier applied to default counts when particleCount is not set. Defaults to 1. */
  density?: number;
  /** Animation speed multiplier. 1 = normal speed, higher = faster. Defaults to 1. */
  animationSpeed?: number;
}

interface Particle {
  id: number;
  type: ParticleType;
  depth: Depth;
  size: number;
  color: string;
  opacity: number;
  duration: number;
  delay: number;
  sway: number;
  drift: number;
  startRotate: number;
  endRotate: number;
  startX: number;
  startY: number;
  fallDistance: number;
  blur: number;
  tumble: number;
}

const MAPLE_COLORS = [
  '#D97326', // orange
  '#C2410C', // burnt orange
  '#FBBF24', // amber
  '#F59E0B', // golden yellow
  '#B91C1C', // muted red
  '#9C6A2A', // golden brown
];

const BLOSSOM_COLORS = [
  '#FBCFE8', // light pink
  '#F9A8D4', // soft rose
  '#F472B6', // blush pink
  '#EC4899', // pink
  '#DB2777', // deeper pink
];

const DEPTH_CONFIG: Record<
  Depth,
  {
    opacity: [number, number];
    duration: [number, number];
    sway: [number, number];
    rotate: number;
    blur: [number, number];
  }
> = {
  background: { opacity: [0.15, 0.30], duration: [20, 30], sway: [15, 30], rotate: 360, blur: [2, 4] },
  middle: { opacity: [0.40, 0.60], duration: [12, 20], sway: [30, 55], rotate: 720, blur: [0, 1] },
  foreground: { opacity: [0.55, 0.80], duration: [8, 15], sway: [50, 85], rotate: 1100, blur: [0, 0] },
};

// Size ranges (px) per depth and particle type.
const SIZE_BY_DEPTH_TYPE: Record<Depth, { maple: [number, number]; blossom: [number, number] }> = {
  background: { maple: [16, 22], blossom: [20, 26] },
  middle: { maple: [24, 34], blossom: [24, 34] },
  foreground: { maple: [38, 58], blossom: [30, 42] },
};

const rand = (min: number, max: number): number => Math.random() * (max - min) + min;
const randInt = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min;
function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Detailed maple leaf silhouette with visible veins.
const MAPLE_SVG = (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    role="none"
  >
    <path
      fill="currentColor"
      d="M16 0.5 C20 0.5 24 3 25 7 C26 11 25 16 22 20 C20 23 18 25 16 26 C14 25 12 23 10 20 C7 16 6 11 7 7 C8 3 12 0.5 16 0.5 Z"
    />
    <path
      fill="currentColor"
      opacity="0.55"
      d="M16 6 C18 6 20 9 20 12 C20 15 18 18 16 18 C14 18 12 15 12 12 C12 9 14 6 16 6 Z"
    />
    <path
      fill="currentColor"
      opacity="0.45"
      d="M16 8 C18 8 20 10 18 13 C16 13 14 11 16 8 Z"
    />
    <path
      fill="currentColor"
      opacity="0.45"
      d="M16 8 C14 8 12 10 14 13 C16 13 18 11 16 8 Z"
    />
  </svg>
);

// Detailed five-petal cherry blossom with distinct rounded petals.
const BLOSSOM_SVG = (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    role="none"
  >
    <g fill="currentColor">
      {/* Petal shape pointing up from centre (16,16), rotated into five positions. */}
      <path d="M16 16 C14.5 14 13.5 11 13.5 7 C13.5 5 14.5 4 16 4 C17.5 4 18.5 5 18.5 7 C18.5 11 17.5 14 16 16 Z" transform="rotate(0 16 16)" />
      <path d="M16 16 C14.5 14 13.5 11 13.5 7 C13.5 5 14.5 4 16 4 C17.5 4 18.5 5 18.5 7 C18.5 11 17.5 14 16 16 Z" transform="rotate(72 16 16)" />
      <path d="M16 16 C14.5 14 13.5 11 13.5 7 C13.5 5 14.5 4 16 4 C17.5 4 18.5 5 18.5 7 C18.5 11 17.5 14 16 16 Z" transform="rotate(144 16 16)" />
      <path d="M16 16 C14.5 14 13.5 11 13.5 7 C13.5 5 14.5 4 16 4 C17.5 4 18.5 5 18.5 7 C18.5 11 17.5 14 16 16 Z" transform="rotate(216 16 16)" />
      <path d="M16 16 C14.5 14 13.5 11 13.5 7 C13.5 5 14.5 4 16 4 C17.5 4 18.5 5 18.5 7 C18.5 11 17.5 14 16 16 Z" transform="rotate(288 16 16)" />
      {/* Centre of the blossom */}
      <circle cx="16" cy="16" r="2.6" fill="currentColor" opacity="0.95" />
    </g>
  </svg>
);

const buildParticles = (
  width: number,
  height: number,
  types: ('maple' | 'blossom')[] = ['maple', 'blossom'],
  leavesCount: number = randInt(65, 85),
  blossomsCount: number = randInt(25, 35),
  speedMult: number = 1,
): Particle[] => {
  const particles: Particle[] = [];
  let id = 0;

  const add = (type: ParticleType, count: number, colors: readonly string[]) => {
    for (let i = 0; i < count; i += 1) {
      const depth: Depth = pick(['background', 'middle', 'foreground']);
      const depthConfig = DEPTH_CONFIG[depth];
      const sizeRange = SIZE_BY_DEPTH_TYPE[depth][type];
      const size = rand(sizeRange[0], sizeRange[1]);
      const startRotate = rand(0, 360);
      const duration = rand(depthConfig.duration[0], depthConfig.duration[1]) / speedMult;
      particles.push({
        id: id += 1,
        type,
        depth,
        size,
        color: pick(colors),
        opacity: rand(depthConfig.opacity[0], depthConfig.opacity[1]),
        duration,
        delay: rand(0, 20),
        sway: rand(depthConfig.sway[0], depthConfig.sway[1]),
        drift: rand(-100, 100),
        startRotate,
        endRotate: startRotate + depthConfig.rotate + rand(-90, 90),
        startX: rand(-30, width + 30),
        startY: rand(-size - 20, height),
        fallDistance: height + size + rand(60, 140),
        blur: rand(depthConfig.blur[0], depthConfig.blur[1]),
        tumble: rand(-12, 12),
      });
    }
  };

  if (types.includes('maple')) {
    add('maple', leavesCount, MAPLE_COLORS);
  }
  if (types.includes('blossom')) {
    add('blossom', blossomsCount, BLOSSOM_COLORS);
  }

  return particles;
};

const FallingParticles = React.memo<FallingParticlesProps>(({ className, particleTypes, particleCount, density, animationSpeed }: FallingParticlesProps) => {
  const prefersReducedMotion = useReducedMotion();
  const { width, height } = useViewport();

  // Default densities: desktop 24-32 visible particles, mobile 12-18.
  const defaultLeaves = density
    ? Math.floor(randInt(12, 16) * density)
    : randInt(24, 32);
  const defaultBlossoms = density
    ? Math.floor(randInt(6, 10) * density)
    : randInt(12, 16);

  const leavesCount = particleCount?.leaves ?? defaultLeaves;
  const blossomsCount = particleCount?.blossoms ?? defaultBlossoms;

  const types = particleTypes ?? ['maple', 'blossom'];
  const speedMult = animationSpeed ?? 1;

  const particles = React.useMemo(() => buildParticles(width, height, types, leavesCount, blossomsCount, speedMult), [
    width,
    height,
    types,
    leavesCount,
    blossomsCount,
    speedMult,
  ]);

  if (prefersReducedMotion || !width || !height) {
    return null;
  }

  return (
    <div
      className={`relative inset-0 pointer-events-none overflow-hidden ${className ?? ''}`}
      style={{ width: '100%', height: '100%', maxWidth: '100%', overflow: 'hidden' }}
    >
      {particles.map((p) => {
        const xKeyframes = [p.drift, p.drift + p.sway, p.drift - p.sway, p.drift + p.sway, p.drift];

        return (
          <motion.div
            key={p.id}
            className="absolute pointer-events-none"
            style={{
              left: p.startX,
              top: p.startY,
              width: p.size,
              height: p.size,
              color: p.color,
              opacity: p.opacity,
              filter: p.blur > 0 ? `blur(${p.blur}px)` : 'none',
              maxWidth: '100vw',
            }}
            initial={{ x: 0, y: 0, rotate: p.startRotate }}
            animate={{
              x: xKeyframes,
              y: p.fallDistance,
              rotate: p.endRotate,
            }}
            transition={{
              x: {
                duration: p.duration * 1.4,
                ease: 'linear',
                repeat: Infinity,
                repeatType: 'loop',
                delay: p.delay,
              },
              y: {
                duration: p.duration,
                ease: 'linear',
                repeat: Infinity,
                repeatType: 'loop',
                delay: p.delay,
              },
              rotate: {
                duration: p.duration * 0.9,
                ease: 'linear',
                repeat: Infinity,
                repeatType: 'loop',
                delay: p.delay,
              },
            }}
          >
            {p.type === 'maple' ? MAPLE_SVG : BLOSSOM_SVG}
          </motion.div>
        );
      })}
    </div>
  );
});

FallingParticles.displayName = 'FallingParticles';
export default FallingParticles;
