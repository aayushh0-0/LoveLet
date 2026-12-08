import * as React from 'react';
import { useReducedMotion, useViewport } from '../hooks/useMedia';

type ParticleType = 'maple' | 'blossom';
type VisualVariant =
  | 'maple'
  | 'petal'
  | 'blossom'
  | 'wildflower'
  | 'botanicalPetal'
  | 'goldSparkle';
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
  /** Whether to weave occasional tiny antique-gold sparkles into the falling drift. */
  includeSparkles?: boolean;
}

interface Particle {
  id: number;
  variant: VisualVariant;
  depth: Depth;
  size: number;
  color: string;
  opacity: number;
  duration: number;
  negativeDelay: number;
  sway1: number;
  sway2: number;
  sway3: number;
  driftEnd: number;
  startRotate: number;
  endRotate: number;
  startXPercent: number;
  fallDistance: number;
  blur: number;
  animName: 'botanicalDriftA' | 'botanicalDriftB' | 'botanicalDriftC';
}

const MAPLE_COLORS = [
  '#8B2528', // muted burgundy
  '#B65D68', // dusty rose
  '#D99B26', // golden amber
  '#D97326', // soft orange
  '#E08E45', // warm autumn apricot
  '#9C6A2A', // aged chestnut gold
] as const;

const BLOSSOM_PETAL_COLORS = [
  '#FBCFE8', // cherry pink
  '#F9A8D4', // soft rose
  '#F472B6', // blush rose
  '#FDE2EB', // pale sakura
] as const;

const WILDFLOWER_COLORS = ['#FFFDF8', '#FFE8EE', '#FFF5E8'] as const;
const BOTANICAL_PETAL_COLORS = ['#8DA074', '#A7B88E', '#C9A86A'] as const;
const GOLD_SPARKLE_COLORS = ['#E8C476', '#F5DC9F', '#D4AF6A'] as const;

const DEPTH_CONFIG: Record<
  Depth,
  {
    opacity: [number, number];
    duration: [number, number];
    sway: [number, number];
    rotate: number;
    blur: number;
  }
> = {
  background: { opacity: [0.22, 0.38], duration: [17, 25], sway: [18, 36], rotate: 280, blur: 1.5 },
  middle: { opacity: [0.48, 0.72], duration: [11, 17], sway: [28, 56], rotate: 460, blur: 0 },
  foreground: { opacity: [0.65, 0.88], duration: [7.5, 13], sway: [42, 82], rotate: 680, blur: 0 },
};

const SIZE_BY_DEPTH_VARIANT: Record<Depth, Record<VisualVariant, [number, number]>> = {
  background: {
    maple: [16, 22],
    petal: [10, 15],
    blossom: [14, 20],
    wildflower: [13, 18],
    botanicalPetal: [10, 14],
    goldSparkle: [7, 10],
  },
  middle: {
    maple: [22, 32],
    petal: [13, 19],
    blossom: [18, 25],
    wildflower: [16, 22],
    botanicalPetal: [12, 17],
    goldSparkle: [9, 13],
  },
  foreground: {
    maple: [30, 44],
    petal: [16, 23],
    blossom: [22, 30],
    wildflower: [20, 27],
    botanicalPetal: [14, 20],
    goldSparkle: [11, 15],
  },
};

const ANIM_NAMES = ['botanicalDriftA', 'botanicalDriftB', 'botanicalDriftC'] as const;
const DEFAULT_PARTICLE_TYPES: ParticleType[] = ['maple', 'blossom'];

const rand = (min: number, max: number): number => Math.random() * (max - min) + min;
const randInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;
function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const MAPLE_SVG = (
  <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path
      fill="currentColor"
      d="M16 2 L18.5 8.5 L24.5 6.5 L21.5 12.5 L28 14 L22.5 18 L24.5 23 L17.5 21.5 L16 29.5 L14.5 21.5 L7.5 23 L9.5 18 L4 14 L10.5 12.5 L7.5 6.5 L13.5 8.5 Z"
    />
    <path
      d="M16 5 V25 M16 14 L10.5 10.5 M16 14 L21.5 10.5 M16 18 L11 19.5 M16 18 L21 19.5"
      stroke="rgba(255,246,230,0.45)"
      strokeWidth="0.9"
      strokeLinecap="round"
    />
  </svg>
);

const PETAL_SVG = (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path
      fill="currentColor"
      d="M12 2.5 C15.8 5.2 18.5 10.2 17.4 15.2 C16.5 19.2 13.8 21.5 12 21.5 C10.2 21.5 7.5 19.2 6.6 15.2 C5.5 10.2 8.2 5.2 12 2.5 Z"
    />
    <path
      d="M12 5.5 C12.4 10 12.2 14.5 12 19"
      stroke="rgba(255,255,255,0.48)"
      strokeWidth="0.9"
      strokeLinecap="round"
    />
  </svg>
);

const BLOSSOM_SVG = (
  <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g fill="currentColor">
      {[0, 72, 144, 216, 288].map((deg) => (
        <path
          key={deg}
          d="M16 16 C13.8 13.2 12.6 9.5 13.2 6 C13.7 4.4 14.9 4 16 5.2 C17.1 4 18.3 4.4 18.8 6 C19.4 9.5 18.2 13.2 16 16 Z"
          transform={`rotate(${deg} 16 16)`}
        />
      ))}
    </g>
    <circle cx="16" cy="16" r="2.6" fill="#C9A86A" fillOpacity="0.9" />
  </svg>
);

const WILDFLOWER_SVG = (
  <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g fill="currentColor">
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse
          key={deg}
          cx="14"
          cy="7.5"
          rx="2.6"
          ry="4.6"
          transform={`rotate(${deg} 14 14)`}
        />
      ))}
    </g>
    <circle cx="14" cy="14" r="2.8" fill="#E8C06A" />
  </svg>
);

const BOTANICAL_PETAL_SVG = (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path
      fill="currentColor"
      d="M12 2 C15.2 6.4 16.5 11.4 14.8 16.8 C13.8 19.6 12.6 21.2 12 21.8 C11.4 21.2 10.2 19.6 9.2 16.8 C7.5 11.4 8.8 6.4 12 2 Z"
    />
  </svg>
);

const GOLD_SPARKLE_SVG = (
  <svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path
      fill="currentColor"
      d="M10 1.5 L11.7 7.6 L18 10 L11.7 12.4 L10 18.5 L8.3 12.4 L2 10 L8.3 7.6 Z"
    />
  </svg>
);

function renderParticleSvg(variant: VisualVariant) {
  switch (variant) {
    case 'maple':
      return MAPLE_SVG;
    case 'petal':
      return PETAL_SVG;
    case 'blossom':
      return BLOSSOM_SVG;
    case 'wildflower':
      return WILDFLOWER_SVG;
    case 'botanicalPetal':
      return BOTANICAL_PETAL_SVG;
    case 'goldSparkle':
      return GOLD_SPARKLE_SVG;
  }
}

function pickFloralVariant(): { variant: VisualVariant; color: string } {
  const roll = Math.random();
  if (roll < 0.44) {
    return { variant: 'petal', color: pick(BLOSSOM_PETAL_COLORS) };
  }
  if (roll < 0.72) {
    return { variant: 'blossom', color: pick(BLOSSOM_PETAL_COLORS) };
  }
  if (roll < 0.89) {
    return { variant: 'wildflower', color: pick(WILDFLOWER_COLORS) };
  }
  return { variant: 'botanicalPetal', color: pick(BOTANICAL_PETAL_COLORS) };
}

function createParticle(
  id: number,
  variant: VisualVariant,
  color: string,
  height: number,
  speedMult: number,
  overrides?: Partial<Pick<Particle, 'startXPercent' | 'negativeDelay' | 'depth'>>
): Particle {
  const depth: Depth = overrides?.depth ?? pick(['background', 'middle', 'foreground']);
  const cfg = DEPTH_CONFIG[depth];
  const sizeRange = SIZE_BY_DEPTH_VARIANT[depth][variant];
  const size = rand(sizeRange[0], sizeRange[1]);
  const duration = rand(cfg.duration[0], cfg.duration[1]) / speedMult;
  const swayMag = rand(cfg.sway[0], cfg.sway[1]);
  const dir = Math.random() > 0.5 ? 1 : -1;
  const startRotate = rand(0, 360);

  return {
    id,
    variant,
    depth,
    size,
    color,
    opacity: rand(cfg.opacity[0], cfg.opacity[1]),
    duration,
    negativeDelay: overrides?.negativeDelay ?? -rand(0, duration),
    sway1: dir * swayMag,
    sway2: -dir * swayMag * rand(0.55, 0.95),
    sway3: dir * swayMag * rand(0.75, 1.15),
    driftEnd: rand(-55, 55) + dir * 24,
    startRotate,
    endRotate: startRotate + dir * (cfg.rotate + rand(-90, 120)),
    startXPercent: overrides?.startXPercent ?? rand(-3, 99),
    fallDistance: height + size + rand(110, 180),
    blur: cfg.blur,
    animName: pick(ANIM_NAMES),
  };
}

const buildParticles = (
  height: number,
  types: ParticleType[],
  leavesCount: number,
  blossomsCount: number,
  speedMult: number,
  sparklesCount: number
): Particle[] => {
  const particles: Particle[] = [];
  let id = 0;

  if (types.includes('maple')) {
    for (let i = 0; i < leavesCount; i += 1) {
      particles.push(
        createParticle((id += 1), 'maple', pick(MAPLE_COLORS), height, speedMult)
      );
    }
  }

  if (types.includes('blossom')) {
    let remaining = blossomsCount;
    while (remaining > 0) {
      // Introduce occasional small clusters of 2–3 petals drifting in the same breeze pocket
      if (remaining >= 3 && Math.random() < 0.28) {
        const anchorX = rand(4, 92);
        const clusterDepth: Depth = pick(['middle', 'foreground']);
        const baseDelay = -rand(0, 14);
        const clusterSize = 3;
        for (let c = 0; c < clusterSize; c += 1) {
          const { variant, color } =
            c === 0 ? pickFloralVariant() : { variant: 'petal' as const, color: pick(BLOSSOM_PETAL_COLORS) };
          particles.push(
            createParticle((id += 1), variant, color, height, speedMult, {
              depth: clusterDepth,
              startXPercent: Math.min(98, Math.max(0, anchorX + rand(-3.5, 3.5))),
              negativeDelay: baseDelay - rand(0, 0.8),
            })
          );
        }
        remaining -= clusterSize;
      } else {
        const { variant, color } = pickFloralVariant();
        particles.push(createParticle((id += 1), variant, color, height, speedMult));
        remaining -= 1;
      }
    }
  }

  for (let s = 0; s < sparklesCount; s += 1) {
    particles.push(
      createParticle((id += 1), 'goldSparkle', pick(GOLD_SPARKLE_COLORS), height, speedMult * 0.9, {
        depth: pick(['background', 'middle']),
      })
    );
  }

  return particles;
};

const FallingParticles = React.memo<FallingParticlesProps>(
  ({
    className,
    particleTypes,
    particleCount,
    density = 1,
    animationSpeed = 1,
    includeSparkles = false,
  }) => {
    const prefersReducedMotion = useReducedMotion();
    const { width, height } = useViewport();

    const activeTypes = particleTypes ?? DEFAULT_PARTICLE_TYPES;
    const typesKey = activeTypes.join(',');
    const explicitLeaves = particleCount?.leaves;
    const explicitBlossoms = particleCount?.blossoms;

    const particles = React.useMemo(() => {
      if (!width || !height) {
        return [];
      }
      const types = (typesKey ? typesKey.split(',') : DEFAULT_PARTICLE_TYPES) as ParticleType[];
      const isCompactViewport = width < 640;
      const viewportFactor = isCompactViewport ? 0.45 : 1;

      const leavesCount = Math.min(
        30,
        explicitLeaves ?? Math.max(3, Math.round(randInt(16, 22) * density * viewportFactor))
      );
      const blossomsCount = Math.min(
        42,
        explicitBlossoms ?? Math.max(4, Math.round(randInt(26, 34) * density * viewportFactor))
      );
      const sparklesCount = includeSparkles
        ? Math.max(4, Math.round(10 * density * viewportFactor))
        : 0;

      return buildParticles(
        height,
        types,
        leavesCount,
        blossomsCount,
        animationSpeed,
        sparklesCount
      );
    }, [
      width,
      height,
      typesKey,
      explicitLeaves,
      explicitBlossoms,
      density,
      animationSpeed,
      includeSparkles,
    ]);

    if (prefersReducedMotion || !width || !height) {
      return null;
    }

    return (
      <div
        className={`relative inset-0 pointer-events-none overflow-hidden ${className ?? ''}`}
        style={{ width: '100%', height: '100%', maxWidth: '100%', overflow: 'hidden' }}
        aria-hidden="true"
      >
        {particles.map((p) => (
          <div
            key={p.id}
            className="botanical-particle absolute top-0 pointer-events-none"
            style={
              {
                left: `${p.startXPercent}%`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                color: p.color,
                opacity: p.opacity,
                filter: width >= 640 && p.blur > 0 ? `blur(${p.blur}px)` : undefined,
                animationName: p.animName,
                animationDuration: `${p.duration.toFixed(2)}s`,
                animationDelay: `${p.negativeDelay.toFixed(2)}s`,
                '--sway-1': `${p.sway1.toFixed(1)}px`,
                '--sway-2': `${p.sway2.toFixed(1)}px`,
                '--sway-3': `${p.sway3.toFixed(1)}px`,
                '--drift-end': `${p.driftEnd.toFixed(1)}px`,
                '--r-start': `${p.startRotate.toFixed(1)}deg`,
                '--r-end': `${p.endRotate.toFixed(1)}deg`,
                '--fall-dist': `${p.fallDistance.toFixed(0)}px`,
              } as React.CSSProperties
            }
          >
            {renderParticleSvg(p.variant)}
          </div>
        ))}
      </div>
    );
  }
);

FallingParticles.displayName = 'FallingParticles';
export default FallingParticles;
