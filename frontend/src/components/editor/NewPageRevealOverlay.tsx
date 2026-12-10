import { motion } from 'framer-motion';
import * as React from 'react';

interface NewPageRevealOverlayProps {
  revealKey: number;
  prefersReducedMotion: boolean;
}

type ParticleKind =
  | 'burgundy-heart'
  | 'blush-heart'
  | 'gold-sparkle'
  | 'botanical-leaf'
  | 'floral-blossom'
  | 'ribbon-curl';

interface RevealParticle {
  id: number;
  kind: ParticleKind;
  startX: string;
  startY: string;
  dx: number;
  dy: number;
  rotateStart: number;
  rotateEnd: number;
  scaleStart: number;
  scalePeak: number;
  sizePx: number;
  delay: number;
  duration: number;
}

const REVEAL_EASE = [0.22, 1, 0.36, 1] as const;

const REVEAL_PARTICLES: RevealParticle[] = [
  { id: 1, kind: 'burgundy-heart', startX: '14%', startY: '18%', dx: -68, dy: -56, rotateStart: -14, rotateEnd: -28, scaleStart: 0.4, scalePeak: 1.08, sizePx: 18, delay: 0.04, duration: 1.55 },
  { id: 2, kind: 'gold-sparkle', startX: '24%', startY: '10%', dx: -36, dy: -74, rotateStart: 0, rotateEnd: 65, scaleStart: 0.35, scalePeak: 1.15, sizePx: 15, delay: 0.08, duration: 1.48 },
  { id: 3, kind: 'botanical-leaf', startX: '8%', startY: '36%', dx: -78, dy: -16, rotateStart: -24, rotateEnd: -58, scaleStart: 0.5, scalePeak: 1.05, sizePx: 22, delay: 0.1, duration: 1.72 },
  { id: 4, kind: 'floral-blossom', startX: '12%', startY: '66%', dx: -72, dy: 28, rotateStart: -10, rotateEnd: 24, scaleStart: 0.45, scalePeak: 1.1, sizePx: 20, delay: 0.14, duration: 1.76 },
  { id: 5, kind: 'blush-heart', startX: '20%', startY: '84%', dx: -44, dy: 64, rotateStart: 8, rotateEnd: 26, scaleStart: 0.45, scalePeak: 1, sizePx: 16, delay: 0.18, duration: 1.66 },
  { id: 6, kind: 'gold-sparkle', startX: '38%', startY: '8%', dx: -16, dy: -78, rotateStart: 12, rotateEnd: 92, scaleStart: 0.3, scalePeak: 1.12, sizePx: 14, delay: 0.12, duration: 1.52 },
  { id: 7, kind: 'ribbon-curl', startX: '48%', startY: '12%', dx: 18, dy: -66, rotateStart: -18, rotateEnd: 14, scaleStart: 0.55, scalePeak: 1.02, sizePx: 22, delay: 0.06, duration: 1.78 },
  { id: 8, kind: 'blush-heart', startX: '64%', startY: '10%', dx: 38, dy: -70, rotateStart: 6, rotateEnd: 28, scaleStart: 0.4, scalePeak: 1.1, sizePx: 17, delay: 0.09, duration: 1.62 },
  { id: 9, kind: 'floral-blossom', startX: '84%', startY: '16%', dx: 64, dy: -52, rotateStart: 0, rotateEnd: 34, scaleStart: 0.45, scalePeak: 1.08, sizePx: 21, delay: 0.05, duration: 1.68 },
  { id: 10, kind: 'gold-sparkle', startX: '90%', startY: '30%', dx: 76, dy: -22, rotateStart: 0, rotateEnd: -70, scaleStart: 0.35, scalePeak: 1.18, sizePx: 16, delay: 0.11, duration: 1.54 },
  { id: 11, kind: 'botanical-leaf', startX: '92%', startY: '50%', dx: 82, dy: 8, rotateStart: 16, rotateEnd: 54, scaleStart: 0.5, scalePeak: 1.06, sizePx: 22, delay: 0.16, duration: 1.78 },
  { id: 12, kind: 'burgundy-heart', startX: '86%', startY: '72%', dx: 68, dy: 42, rotateStart: 12, rotateEnd: 34, scaleStart: 0.4, scalePeak: 1.12, sizePx: 18, delay: 0.13, duration: 1.64 },
  { id: 13, kind: 'gold-sparkle', startX: '76%', startY: '88%', dx: 44, dy: 66, rotateStart: 18, rotateEnd: 88, scaleStart: 0.3, scalePeak: 1.12, sizePx: 14, delay: 0.22, duration: 1.56 },
  { id: 14, kind: 'ribbon-curl', startX: '54%', startY: '90%', dx: -14, dy: 68, rotateStart: 12, rotateEnd: -20, scaleStart: 0.5, scalePeak: 1.04, sizePx: 22, delay: 0.19, duration: 1.75 },
  { id: 15, kind: 'botanical-leaf', startX: '34%', startY: '92%', dx: -38, dy: 60, rotateStart: -8, rotateEnd: -38, scaleStart: 0.48, scalePeak: 1.05, sizePx: 20, delay: 0.21, duration: 1.7 },
  { id: 16, kind: 'gold-sparkle', startX: '7%', startY: '52%', dx: -80, dy: 6, rotateStart: 0, rotateEnd: 78, scaleStart: 0.3, scalePeak: 1.1, sizePx: 13, delay: 0.2, duration: 1.5 },
  { id: 17, kind: 'blush-heart', startX: '76%', startY: '22%', dx: 54, dy: -46, rotateStart: -6, rotateEnd: 18, scaleStart: 0.45, scalePeak: 1.06, sizePx: 15, delay: 0.24, duration: 1.58 },
  { id: 18, kind: 'floral-blossom', startX: '24%', startY: '24%', dx: -52, dy: -44, rotateStart: 14, rotateEnd: -24, scaleStart: 0.42, scalePeak: 1.06, sizePx: 18, delay: 0.26, duration: 1.65 },
  { id: 19, kind: 'burgundy-heart', startX: '8%', startY: '82%', dx: -56, dy: 48, rotateStart: -12, rotateEnd: -34, scaleStart: 0.4, scalePeak: 1.02, sizePx: 15, delay: 0.28, duration: 1.62 },
  { id: 20, kind: 'gold-sparkle', startX: '92%', startY: '82%', dx: 58, dy: 48, rotateStart: 8, rotateEnd: 76, scaleStart: 0.35, scalePeak: 1.14, sizePx: 15, delay: 0.25, duration: 1.58 },
];

function renderParticleArtwork(kind: ParticleKind): React.ReactNode {
  switch (kind) {
    case 'burgundy-heart':
      return (
        <svg viewBox="0 0 24 24" className="h-full w-full" fill="none">
          <path
            d="M12 20.6C12 20.6 4 15.1 4 9.2C4 6.5 6.1 4.5 8.6 4.5C10.1 4.5 11.4 5.3 12 6.5C12.6 5.3 13.9 4.5 15.4 4.5C17.9 4.5 20 6.5 20 9.2C20 15.1 12 20.6 12 20.6Z"
            fill="#7A1C24"
            fillOpacity="0.9"
            stroke="#541118"
            strokeWidth="0.9"
          />
        </svg>
      );
    case 'blush-heart':
      return (
        <svg viewBox="0 0 24 24" className="h-full w-full" fill="none">
          <path
            d="M12 20.4C12 20.4 4.2 15 4.2 9.3C4.2 6.7 6.2 4.8 8.7 4.8C10.2 4.8 11.4 5.6 12 6.7C12.6 5.6 13.8 4.8 15.3 4.8C17.8 4.8 19.8 6.7 19.8 9.3C19.8 15 12 20.4 12 20.4Z"
            fill="#ECA4B8"
            fillOpacity="0.92"
            stroke="#B6556B"
            strokeWidth="0.9"
          />
        </svg>
      );
    case 'gold-sparkle':
      return (
        <svg viewBox="0 0 24 24" className="h-full w-full" fill="none">
          <path
            d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z"
            fill="#D6BD8A"
            stroke="#B89458"
            strokeWidth="0.8"
          />
        </svg>
      );
    case 'botanical-leaf':
      return (
        <svg viewBox="0 0 24 24" className="h-full w-full" fill="none">
          <path
            d="M5 19C5 11.5 10.5 5.5 19 5C18.5 13.5 12.5 19 5 19Z"
            fill="#BCCBA9"
            fillOpacity="0.92"
            stroke="#647452"
            strokeWidth="1"
          />
          <path d="M5.5 18.5L16.5 7.5" stroke="#5A6949" strokeWidth="0.85" strokeLinecap="round" />
        </svg>
      );
    case 'floral-blossom':
      return (
        <svg viewBox="0 0 24 24" className="h-full w-full" fill="none">
          <circle cx="12" cy="6.5" r="3.4" fill="#F8CDD7" stroke="#B66376" strokeWidth="0.7" />
          <circle cx="17.2" cy="10.2" r="3.4" fill="#F8CDD7" stroke="#B66376" strokeWidth="0.7" />
          <circle cx="15.2" cy="16.2" r="3.4" fill="#F4BAC8" stroke="#B66376" strokeWidth="0.7" />
          <circle cx="8.8" cy="16.2" r="3.4" fill="#F4BAC8" stroke="#B66376" strokeWidth="0.7" />
          <circle cx="6.8" cy="10.2" r="3.4" fill="#F8CDD7" stroke="#B66376" strokeWidth="0.7" />
          <circle cx="12" cy="12" r="2.6" fill="#C99B58" stroke="#7A1C24" strokeWidth="0.65" />
        </svg>
      );
    case 'ribbon-curl':
      return (
        <svg viewBox="0 0 28 24" className="h-full w-full" fill="none">
          <path
            d="M4 16C7 8 13 6 15 11C17 16 21 15 24 7"
            stroke="#9C2D38"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M5 17C8 10 13 8 15 12.5"
            stroke="#D6BD8A"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

/**
 * Isolated, GPU-composited decorative stationery burst rendered around a newly added letter sheet.
 * Strictly pointer-events-none so typing, dragging, and buttons are never blocked.
 */
const NewPageRevealOverlay: React.FC<NewPageRevealOverlayProps> = React.memo(
  ({ revealKey, prefersReducedMotion }) => {
    if (!revealKey || prefersReducedMotion) {
      return null;
    }

    return (
      <div
        key={`new-page-burst-${revealKey}`}
        data-testid="new-page-reveal-overlay"
        aria-hidden="true"
        className="pointer-events-none select-none absolute -inset-4 sm:-inset-8 z-40 overflow-visible"
      >
        {/* Warm ambient parchment glow around emerging sheet */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: [0, 0.52, 0], scale: [0.92, 1.03, 1.06] }}
          transition={{ duration: 1.65, ease: REVEAL_EASE }}
          style={{ willChange: 'transform, opacity' }}
          className="absolute inset-4 rounded-2xl bg-[radial-gradient(circle_at_50%_45%,rgba(255,244,214,0.68)_0%,rgba(214,189,138,0.22)_46%,transparent_72%)]"
        />

        {/* Controlled floating burst of vintage stationery motifs */}
        {REVEAL_PARTICLES.map((particle) => (
          <motion.span
            key={particle.id}
            initial={{
              opacity: 0,
              x: 0,
              y: 12,
              scale: particle.scaleStart,
              rotate: particle.rotateStart,
            }}
            animate={{
              opacity: [0, 0.96, 0.88, 0],
              x: [0, particle.dx * 0.58, particle.dx],
              y: [12, particle.dy * 0.54, particle.dy],
              scale: [particle.scaleStart, particle.scalePeak, particle.scalePeak * 0.82],
              rotate: [particle.rotateStart, (particle.rotateStart + particle.rotateEnd) / 2, particle.rotateEnd],
            }}
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              ease: REVEAL_EASE,
              times: [0, 0.24, 0.72, 1],
            }}
            style={{
              left: particle.startX,
              top: particle.startY,
              width: particle.sizePx,
              height: particle.sizePx,
              willChange: 'transform, opacity',
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_2px_4px_rgba(100,44,50,0.14)]"
          >
            {renderParticleArtwork(particle.kind)}
          </motion.span>
        ))}
      </div>
    );
  }
);

NewPageRevealOverlay.displayName = 'NewPageRevealOverlay';
export default NewPageRevealOverlay;
