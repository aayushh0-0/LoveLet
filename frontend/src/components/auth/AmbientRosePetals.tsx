import * as React from 'react';
import { useReducedMotion, useViewport } from '../../hooks/useMedia';

interface PetalConfig {
  id: number;
  leftPercent: number;
  size: number;
  color: string;
  opacity: number;
  duration: number;
  delay: number;
  x1: number;
  x2: number;
  x3: number;
  r0: number;
  r1: number;
}

const PETAL_PRESETS: readonly PetalConfig[] = [
  { id: 1, leftPercent: 7, size: 15, color: '#9E333D', opacity: 0.62, duration: 17.5, delay: -3.2, x1: 24, x2: -14, x3: 18, r0: 15, r1: 310 },
  { id: 2, leftPercent: 18, size: 12, color: '#D98A95', opacity: 0.56, duration: 15.2, delay: -9.6, x1: -20, x2: 18, x3: -12, r0: 85, r1: 390 },
  { id: 3, leftPercent: 31, size: 11, color: '#B44B57', opacity: 0.48, duration: 20.4, delay: -6.1, x1: 18, x2: -22, x3: 10, r0: 42, r1: 295 },
  { id: 4, leftPercent: 72, size: 14, color: '#A53844', opacity: 0.58, duration: 16.4, delay: -4.8, x1: -24, x2: 16, x3: -16, r0: 120, r1: 425 },
  { id: 5, leftPercent: 84, size: 12, color: '#E49CA6', opacity: 0.62, duration: 18.8, delay: -12.4, x1: 20, x2: -18, x3: 14, r0: 25, r1: 350 },
  { id: 6, leftPercent: 93, size: 16, color: '#872530', opacity: 0.54, duration: 14.9, delay: -1.7, x1: -26, x2: 12, x3: -20, r0: 60, r1: 375 },
  { id: 7, leftPercent: 12, size: 13, color: '#C96D75', opacity: 0.5, duration: 21.6, delay: -15.3, x1: 28, x2: -12, x3: 22, r0: 145, r1: 460 },
];

/**
 * Restrained ambient rose petals drifting around the exposed parchment margins,
 * strictly layered behind the stationery composition and suppressed under reduced motion.
 */
const AmbientRosePetals: React.FC = React.memo(() => {
  const prefersReducedMotion = useReducedMotion();
  const { width } = useViewport();

  if (prefersReducedMotion) {
    return null;
  }

  const visiblePetals = width > 0 && width < 640 ? PETAL_PRESETS.slice(0, 4) : PETAL_PRESETS;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
      aria-hidden="true"
    >
      {visiblePetals.map((petal) => (
        <div
          key={petal.id}
          className="signin-petal-drift absolute top-0 pointer-events-none"
          style={
            {
              left: `${petal.leftPercent}%`,
              width: `${petal.size}px`,
              height: `${petal.size}px`,
              color: petal.color,
              '--petal-opacity': String(petal.opacity),
              '--petal-dur': `${petal.duration}s`,
              '--petal-delay': `${petal.delay}s`,
              '--petal-x1': `${petal.x1}px`,
              '--petal-x2': `${petal.x2}px`,
              '--petal-x3': `${petal.x3}px`,
              '--petal-r0': `${petal.r0}deg`,
              '--petal-r1': `${petal.r1}deg`,
            } as React.CSSProperties
          }
        >
          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
            <path
              fill="currentColor"
              d="M12.5 2.5C16.8 4.4 19.2 9.4 17.8 14.8C16.7 18.8 13.7 21.2 11.4 21.4C8.9 21.6 6.8 19.1 6.3 15.3C5.7 10.2 8.4 4.9 12.5 2.5Z"
            />
            <path
              d="M12.2 5.4C12.4 9.8 12.1 14.3 11.5 18.7"
              stroke="rgba(255, 244, 232, 0.38)"
              strokeWidth="0.9"
              strokeLinecap="round"
            />
          </svg>
        </div>
      ))}
    </div>
  );
});

AmbientRosePetals.displayName = 'AmbientRosePetals';

export default AmbientRosePetals;
