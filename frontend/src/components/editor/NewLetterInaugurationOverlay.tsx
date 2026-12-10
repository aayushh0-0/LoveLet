import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import * as React from 'react';
import { useReducedMotion } from '../../hooks/useMedia';

export interface NewLetterInaugurationOverlayProps {
  isOpen: boolean;
  inaugurationKey: number;
  onComplete: () => void;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

interface InaugurationParticle {
  id: number;
  kind: 'petal-burgundy' | 'petal-blush' | 'gold-sparkle';
  angleDeg: number;
  distance: number;
  size: number;
  delay: number;
  duration: number;
}

const INAUGURATION_PARTICLES: InaugurationParticle[] = [
  { id: 1, kind: 'gold-sparkle', angleDeg: -145, distance: 156, size: 15, delay: 0.92, duration: 1.55 },
  { id: 2, kind: 'petal-burgundy', angleDeg: -115, distance: 168, size: 19, delay: 1.0, duration: 1.7 },
  { id: 3, kind: 'gold-sparkle', angleDeg: -85, distance: 148, size: 14, delay: 1.08, duration: 1.5 },
  { id: 4, kind: 'petal-blush', angleDeg: -52, distance: 174, size: 20, delay: 0.96, duration: 1.75 },
  { id: 5, kind: 'gold-sparkle', angleDeg: -22, distance: 152, size: 15, delay: 1.14, duration: 1.52 },
  { id: 6, kind: 'petal-burgundy', angleDeg: 18, distance: 168, size: 18, delay: 1.04, duration: 1.72 },
  { id: 7, kind: 'gold-sparkle', angleDeg: 56, distance: 146, size: 14, delay: 1.18, duration: 1.58 },
  { id: 8, kind: 'petal-blush', angleDeg: 112, distance: 162, size: 19, delay: 1.02, duration: 1.68 },
  { id: 9, kind: 'petal-burgundy', angleDeg: 148, distance: 172, size: 20, delay: 1.1, duration: 1.74 },
  { id: 10, kind: 'gold-sparkle', angleDeg: 174, distance: 150, size: 14, delay: 0.98, duration: 1.56 },
  { id: 11, kind: 'gold-sparkle', angleDeg: -95, distance: 92, size: 12, delay: 1.48, duration: 1.1 },
  { id: 12, kind: 'gold-sparkle', angleDeg: -35, distance: 98, size: 13, delay: 1.5, duration: 1.12 },
  { id: 13, kind: 'gold-sparkle', angleDeg: 28, distance: 94, size: 12, delay: 1.54, duration: 1.15 },
  { id: 14, kind: 'gold-sparkle', angleDeg: 155, distance: 96, size: 13, delay: 1.52, duration: 1.14 },
];

function renderParticleShape(kind: InaugurationParticle['kind']) {
  if (kind === 'gold-sparkle') {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full" fill="none">
        <path
          d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z"
          fill="#D6BD8A"
          stroke="#B89458"
          strokeWidth="0.85"
        />
      </svg>
    );
  }
  const fillColor = kind === 'petal-burgundy' ? '#8C262E' : '#F3BDCB';
  const strokeColor = kind === 'petal-burgundy' ? '#5E161C' : '#BE6B80';
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" fill="none">
      <path
        d="M12 3C16.8 5.2 19.2 10.6 17.5 16.2C15.9 20.3 11.4 21.5 8.1 19.2C5.2 17.1 4.6 11.2 8.2 6.8C9.6 5.1 10.9 3.7 12 3Z"
        fill={fillColor}
        fillOpacity="0.9"
        stroke={strokeColor}
        strokeWidth="0.9"
      />
    </svg>
  );
}

/**
 * Full-screen choreographed inauguration sequence ("The Birth of a New Letter")
 * shown ONLY after save-before-reset has succeeded and the real blank draft is ready.
 * Uses GPU transform & opacity animations cleanly within a fixed overlay.
 */
const NewLetterInaugurationOverlay: React.FC<NewLetterInaugurationOverlayProps> = ({
  isOpen,
  inaugurationKey,
  onComplete,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const onCompleteRef = React.useRef(onComplete);

  React.useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  React.useEffect(() => {
    if (!isOpen || inaugurationKey === 0) return undefined;

    const totalMs = prefersReducedMotion ? 420 : 3500;
    const timer = window.setTimeout(() => {
      onCompleteRef.current();
    }, totalMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isOpen, inaugurationKey, prefersReducedMotion]);

  if (!isOpen || inaugurationKey === 0) {
    return null;
  }

  return (
    <motion.div
      key={`inauguration-${inaugurationKey}`}
      id="new-letter-inauguration-overlay"
      data-testid="new-letter-inauguration"
      data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
      role="status"
      aria-live="polite"
      aria-label="Inaugurating a new blank letter"
      initial={{ opacity: 0 }}
      animate={
        prefersReducedMotion
          ? { opacity: [0, 1, 1, 0] }
          : { opacity: [0, 1, 1, 1, 0] }
      }
      transition={
        prefersReducedMotion
          ? { duration: 0.42, times: [0, 0.25, 0.75, 1] }
          : { duration: 3.5, times: [0, 0.1, 0.84, 0.92, 1], ease: EASE_OUT }
      }
      className="fixed inset-0 z-[45] flex items-center justify-center bg-[#2A1517]/62 backdrop-blur-[2px] p-4 select-none"
    >
      {prefersReducedMotion ? (
        <div className="parchment-letter-sheet relative w-full max-w-sm rounded-2xl border border-[#C9A86A]/85 bg-[#F7EBD5] px-6 py-8 text-center shadow-[0_24px_60px_rgba(42,21,23,0.45)]">
          <div
            className="pointer-events-none absolute inset-[6px] rounded-[13px] border border-[#D6BD8A]/85"
            aria-hidden="true"
          />
          <p className="font-cormorant italic text-2xl font-medium text-[#76242B]">
            A fresh letter awaits
          </p>
          <p className="mt-1 font-label text-xs text-[#493126]/80">
            Preparing your clean parchment sheet...
          </p>
        </div>
      ) : (
        <div className="relative flex flex-col items-center justify-center w-full max-w-[440px]">
          {/* Stage 1 (0-0.4s): Golden Ambient Halo Glow */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.65 }}
            animate={{ opacity: [0, 0.85, 0.75, 0.35, 0], scale: [0.65, 1.08, 1.15, 1.22, 1.28] }}
            transition={{ duration: 3.4, times: [0, 0.14, 0.48, 0.82, 1], ease: EASE_OUT }}
            style={{ willChange: 'transform, opacity' }}
            className="pointer-events-none absolute -inset-16 rounded-full bg-[radial-gradient(circle,rgba(255,244,210,0.68)_0%,rgba(201,168,106,0.34)_44%,transparent_72%)]"
          />

          {/* Stage 3 (1.0-2.6s): Petals & Golden Sparkles along Curved Paths */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
          >
            {INAUGURATION_PARTICLES.map((particle) => {
              const rad = (particle.angleDeg * Math.PI) / 180;
              const midDist = particle.distance * 0.56;
              const curveOffset = particle.id % 2 === 0 ? 18 : -18;
              const endX = Math.cos(rad) * particle.distance;
              const endY = Math.sin(rad) * particle.distance;
              const midX = Math.cos(rad) * midDist + curveOffset;
              const midY = Math.sin(rad) * midDist - Math.abs(curveOffset) * 0.6;

              return (
                <motion.span
                  key={particle.id}
                  initial={{ opacity: 0, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                  animate={{
                    opacity: [0, 0.96, 0.88, 0],
                    x: [0, midX, endX],
                    y: [0, midY, endY],
                    scale: [0.4, 1.08, 0.85],
                    rotate: [0, curveOffset * 1.4, curveOffset * 2.5],
                  }}
                  transition={{
                    duration: particle.duration,
                    delay: particle.delay,
                    ease: EASE_OUT,
                    times: [0, 0.35, 1],
                  }}
                  style={{
                    width: particle.size,
                    height: particle.size,
                    willChange: 'transform, opacity',
                  }}
                  className="absolute"
                >
                  {renderParticleShape(particle.kind)}
                </motion.span>
              );
            })}
          </div>

          {/* Stage 2-5: Vintage Parchment Envelope Opening into Emerging Blank Sheet */}
          <motion.div
            initial={{ opacity: 0, scale: 0.78, y: 30 }}
            animate={{
              opacity: [0, 1, 1, 1, 0],
              scale: [0.78, 1, 1, 0.96, 0.9],
              y: [30, 0, 0, 26, 44],
            }}
            transition={{
              duration: 3.1,
              delay: 0.35,
              times: [0, 0.2, 0.66, 0.86, 1],
              ease: EASE_OUT,
            }}
            style={{ willChange: 'transform, opacity', perspective: '900px' }}
            className="relative w-[290px] sm:w-[360px] h-[196px] sm:h-[236px]"
          >
            {/* Emerging Fresh Blank Letter Sheet sliding upward out of Envelope */}
            <motion.div
              data-testid="inauguration-emerging-sheet"
              initial={{ opacity: 0, y: 42, scale: 0.82 }}
              animate={{
                opacity: [0, 0, 1, 1, 0.96],
                y: [42, 42, -52, -32, -8],
                scale: [0.82, 0.82, 0.96, 1.08, 1.18],
              }}
              transition={{
                duration: 3.2,
                delay: 0.35,
                times: [0, 0.42, 0.68, 0.86, 1],
                ease: EASE_OUT,
              }}
              style={{ willChange: 'transform, opacity' }}
              className="parchment-letter-sheet relative z-20 mx-auto w-[250px] sm:w-[310px] h-[178px] sm:h-[214px] rounded-xl border border-[#C9A86A]/85 bg-[#FFFDF8] px-6 py-6 shadow-[0_18px_42px_rgba(45,14,18,0.28)] overflow-hidden"
            >
              <div
                className="pointer-events-none absolute inset-[6px] rounded-[9px] border border-[#D6BD8A]/80"
                aria-hidden="true"
              />
              {/* Botanical miniature accent at corner of new blank sheet */}
              <svg
                viewBox="0 0 60 40"
                className="pointer-events-none absolute top-3 right-3 h-7 w-10 opacity-75"
                fill="none"
                aria-hidden="true"
              >
                <path d="M12 30C24 22 36 16 50 10" stroke="#7A1C24" strokeWidth="0.9" strokeOpacity="0.6" />
                <ellipse cx="32" cy="18" rx="6" ry="2.8" transform="rotate(-24 32 18)" fill="#BCCBA9" stroke="#647452" strokeWidth="0.6" />
                <circle cx="44" cy="12" r="3" fill="#F3BDCB" stroke="#7A1C24" strokeWidth="0.6" />
              </svg>

              {/* Fresh sheet lines symbolizing blank page ready for writing */}
              <div className="mt-4 flex flex-col items-center text-center">
                <span className="font-cormorant italic text-lg sm:text-xl font-medium text-[#76242B]">
                  A New Letter Begins
                </span>
                <div className="mt-2.5 flex items-center gap-2 w-28">
                  <span className="h-px flex-1 bg-[#C9A86A]/65" />
                  <span className="text-[10px] text-[#B89458]">✦</span>
                  <span className="h-px flex-1 bg-[#C9A86A]/65" />
                </div>
                <div className="mt-4 w-full space-y-2.5 opacity-40">
                  <div className="h-px w-full bg-[#C9A86A]" />
                  <div className="h-px w-5/6 mx-auto bg-[#C9A86A]" />
                  <div className="h-px w-4/6 mx-auto bg-[#C9A86A]" />
                </div>
              </div>

              {/* Stage 6 (3.15-3.45s): Final Golden Shimmer Sweep Across Paper */}
              <motion.div
                aria-hidden="true"
                initial={{ x: '-130%', opacity: 0 }}
                animate={{ x: ['-130%', '140%'], opacity: [0, 0.72, 0] }}
                transition={{ duration: 0.72, delay: 2.75, ease: EASE_OUT }}
                style={{ willChange: 'transform, opacity' }}
                className="pointer-events-none absolute inset-y-0 w-2/3 -skew-x-12 bg-[linear-gradient(90deg,transparent_0%,rgba(255,248,220,0.75)_50%,transparent_100%)]"
              />
            </motion.div>

            {/* Back Pocket & Parchment Frame of Vintage Envelope */}
            <div className="absolute inset-0 z-10 rounded-xl border border-[#B89458]/85 bg-[#F5E9D5] shadow-[0_24px_60px_rgba(32,12,15,0.45)] overflow-hidden">
              <div
                className="pointer-events-none absolute inset-[6px] rounded-[9px] border border-[#D6BD8A]/85"
                aria-hidden="true"
              />
              {/* Bottom Diagonal Envelope Pocket */}
              <div
                className="absolute inset-x-0 bottom-0 h-[56%] border-t border-[#C9A86A]/55 bg-[linear-gradient(180deg,#F2E1C4_0%,#EAD2AF_100%)]"
                style={{ clipPath: 'polygon(0 28%, 50% 0%, 100% 28%, 100% 100%, 0% 100%)' }}
              />
            </div>

            {/* Stage 4: Top Triangular Envelope Flap opening smoothly */}
            <motion.div
              initial={{ rotateX: 0 }}
              animate={{ rotateX: [0, 0, -170, -170] }}
              transition={{
                duration: 2.3,
                delay: 0.35,
                times: [0, 0.56, 0.82, 1],
                ease: EASE_OUT,
              }}
              style={{
                transformOrigin: 'top center',
                backfaceVisibility: 'hidden',
                willChange: 'transform',
                clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              }}
              className="absolute inset-x-0 top-0 z-30 h-[56%] rounded-t-xl border-t border-[#B89458]/80 bg-[linear-gradient(180deg,#F9EFDB_0%,#EAD2AF_100%)] shadow-[0_6px_14px_rgba(73,49,38,0.18)]"
            />

            {/* Stage 3: Burgundy Heart Wax Seal illuminating & dissolving into sparkles */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{
                opacity: [0, 1, 1, 1, 0],
                scale: [0.7, 1, 1.14, 1.2, 0.25],
              }}
              transition={{
                duration: 1.55,
                delay: 0.45,
                times: [0, 0.22, 0.6, 0.78, 1],
                ease: EASE_OUT,
              }}
              style={{ willChange: 'transform, opacity' }}
              className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 z-40"
            >
              <div className="wax-seal-rose relative flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#5E1920] ring-2 ring-[#C9A86A]/70 shadow-[0_8px_20px_rgba(74,18,22,0.42)]">
                <div className="absolute inset-[4px] rounded-full border border-[#D6BD8A]/65" />
                <Heart className="h-5 w-5 text-[#FFF4E2] fill-[#FFF4E2]/20" strokeWidth={1.8} />
              </div>
            </motion.div>
          </motion.div>

          {/* Subtle Editorial Caption beneath Envelope */}
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: [0, 1, 1, 0], y: [8, 0, 0, -4] }}
            transition={{ duration: 3.0, delay: 0.4, times: [0, 0.16, 0.8, 1] }}
            className="mt-7 font-cormorant italic text-xl sm:text-2xl font-medium text-[#FFF4E2] tracking-wide drop-shadow-[0_2px_8px_rgba(20,6,8,0.65)]"
          >
            Unsealing a fresh LoveLet sheet...
          </motion.p>
        </div>
      )}
    </motion.div>
  );
};

export default NewLetterInaugurationOverlay;
