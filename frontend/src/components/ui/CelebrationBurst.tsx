import { motion } from 'framer-motion';
import * as React from 'react';
import { useReducedMotion } from '../../hooks/useMedia';

export interface CelebrationBurstProps {
  /** Monotonic trigger counter (> 0 triggers a burst radiating outward from center). */
  burstKey: number;
}

type BurstShape = 'star' | 'confetti' | 'heart' | 'sparkle' | 'floral';

interface BurstParticle {
  id: number;
  shape: BurstShape;
  color: string;
  size: number;
  x: number;
  y: number;
  rotate: number;
  delay: number;
  duration: number;
}

const SHAPES: readonly BurstShape[] = [
  'star',
  'confetti',
  'heart',
  'sparkle',
  'floral',
  'confetti',
  'star',
  'floral',
];

const PALETTE: Record<BurstShape, readonly string[]> = {
  star: ['#F3DFB4', '#D4AF6A', '#C9A86A'],
  confetti: ['#76242B', '#9E2A30', '#D98B91', '#F4A6B8', '#C9A86A'],
  heart: ['#76242B', '#B84A58', '#D98B91'],
  sparkle: ['#2D5A27', '#9BB58F', '#E7C98A'],
  floral: ['#FCE7F3', '#D98B91', '#FFF6D0'],
};

function createBurstParticles(count = 32): BurstParticle[] {
  const list: BurstParticle[] = [];
  for (let i = 0; i < count; i += 1) {
    // Spread particles evenly across 360deg with gentle organic jitter
    const baseAngle = (i / count) * Math.PI * 2;
    const angle = baseAngle + ((i % 3) - 1) * 0.14;
    const ringTier = i % 3;
    const radius = ringTier === 0 ? 155 : ringTier === 1 ? 115 : 185;
    const shape = SHAPES[i % SHAPES.length];
    const colors = PALETTE[shape];

    list.push({
      id: i,
      shape,
      color: colors[i % colors.length],
      size: shape === 'confetti' ? 11 : shape === 'star' || shape === 'floral' ? 15 : 13,
      x: Math.round(Math.cos(angle) * radius),
      y: Math.round(Math.sin(angle) * radius * 0.86 - 10),
      rotate: ((i % 2 === 0 ? 1 : -1) * (140 + (i * 37) % 200)),
      delay: (i % 4) * 0.03,
      duration: 1.15 + (i % 3) * 0.16,
    });
  }
  return list;
}

const BURST_PARTICLES = createBurstParticles(32);

function renderShape(shape: BurstShape, color: string, size: number) {
  switch (shape) {
    case 'star':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2.5 L14.4 8.2 L20.5 9.1 L16 13.4 L17.1 19.5 L12 16.5 L6.9 19.5 L8 13.4 L3.5 9.1 L9.6 8.2 Z"
            fill={color}
          />
        </svg>
      );
    case 'heart':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 20 C12 20 4.5 14.5 4.5 9.5 C4.5 7 6.5 5 8.8 5 C10.3 5 11.4 5.9 12 7.2 C12.6 5.9 13.7 5 15.2 5 C17.5 5 19.5 7 19.5 9.5 C19.5 14.5 12 20 12 20 Z"
            fill={color}
          />
        </svg>
      );
    case 'sparkle':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2 C12.8 8.2 15.8 11.2 22 12 C15.8 12.8 12.8 15.8 12 22 C11.2 15.8 8.2 12.8 2 12 C8.2 11.2 11.2 8.2 12 2 Z"
            fill={color}
          />
        </svg>
      );
    case 'floral':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <g fill={color}>
            {[0, 72, 144, 216, 288].map((deg) => (
              <ellipse
                key={deg}
                cx="12"
                cy="6.5"
                rx="2.6"
                ry="4"
                transform={`rotate(${deg} 12 12)`}
              />
            ))}
          </g>
          <circle cx="12" cy="12" r="2.2" fill="#D4AF6A" />
        </svg>
      );
    case 'confetti':
      return (
        <span
          className="block rounded-[2px]"
          style={{
            width: `${size}px`,
            height: `${Math.round(size * 0.55)}px`,
            backgroundColor: color,
          }}
        />
      );
  }
}

/**
 * Celebratory radial burst of gold stars, burgundy/rose confetti, hearts,
 * botanical sparkles, and floral petals triggered cleanly when an envelope seals.
 */
const CelebrationBurst: React.FC<CelebrationBurstProps> = React.memo(({ burstKey }) => {
  const prefersReducedMotion = useReducedMotion();

  if (burstKey <= 0) {
    return null;
  }

  if (prefersReducedMotion) {
    return (
      <div
        key={`celebration-reduced-${burstKey}`}
        data-testid="seal-celebration-burst"
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[50.7692%] z-40 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#D4AF6A]/65 bg-[#F5DC9F]/15"
      />
    );
  }

  return (
    <div
      key={`celebration-${burstKey}`}
      data-testid="seal-celebration-burst"
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-[50.7692%] z-40 h-0 w-0"
    >
      {/* Expanding Warm Antique-Gold Halo Ring */}
      <motion.span
        initial={{ scale: 0.45, opacity: 0.9 }}
        animate={{ scale: 2.8, opacity: 0 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="absolute -left-10 -top-10 h-20 w-20 rounded-full border-2 border-[#E7C98A]"
      />

      {BURST_PARTICLES.map((p) => (
        <motion.div
          key={p.id}
          initial={{ x: 0, y: 0, scale: 0.35, rotate: 0, opacity: 0 }}
          animate={{
            x: p.x,
            y: p.y,
            scale: [0.35, 1.15, 0.9, 0.55],
            rotate: p.rotate,
            opacity: [0, 1, 0.95, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2"
        >
          {renderShape(p.shape, p.color, p.size)}
        </motion.div>
      ))}
    </div>
  );
});

CelebrationBurst.displayName = 'CelebrationBurst';

export default CelebrationBurst;
