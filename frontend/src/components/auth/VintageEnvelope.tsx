import { motion } from 'framer-motion';
import * as React from 'react';
import { useReducedMotion } from '../../hooks/useMedia';
import EnvelopeFlap from './EnvelopeFlap';
import WaxSeal from '../ui/WaxSeal';

interface VintageEnvelopeProps {
  children: React.ReactNode;
  variant?: 'full' | 'compact';
}

const SEAL_MOTES = [
  { id: 1, top: '-12%', left: '8%', size: 4, dur: '4.1s', delay: '0.2s', dx: '-3px', dy: '-5px' },
  { id: 2, top: '14%', left: '108%', size: 3.5, dur: '4.8s', delay: '1.1s', dx: '4px', dy: '-3px' },
  { id: 3, top: '92%', left: '96%', size: 4.5, dur: '3.9s', delay: '2.0s', dx: '3px', dy: '4px' },
  { id: 4, top: '96%', left: '6%', size: 3.5, dur: '5.1s', delay: '0.7s', dx: '-4px', dy: '3px' },
  { id: 5, top: '-8%', left: '88%', size: 3, dur: '4.4s', delay: '1.6s', dx: '2px', dy: '-4px' },
] as const;

/**
 * Layered burgundy stationery envelope composition:
 * - Envelope fades and slides smoothly into position.
 * - Emerging letter rises from the back pocket with 3D perspective.
 * - Wax seal settles with a restrained gold shimmer, breathes gently, and
 *   provides tactile hover, compression, and ripple feedback on interaction.
 */
const VintageEnvelope: React.FC<VintageEnvelopeProps> = ({
  children,
  variant = 'full',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const isCompact = variant === 'compact';
  const [shimmerKey, setShimmerKey] = React.useState(0);
  const [rippleKey, setRippleKey] = React.useState(0);
  const [isPressed, setIsPressed] = React.useState(false);
  const timersRef = React.useRef<Array<ReturnType<typeof setTimeout>>>([]);

  const uid = React.useId().replace(/:/g, '-');
  const backGradId = `${uid}-env-back`;
  const pocketGradId = `${uid}-env-pocket`;
  const leftGradId = `${uid}-env-left`;
  const rightGradId = `${uid}-env-right`;
  const bottomGradId = `${uid}-env-bottom`;
  const flapShadowId = `${uid}-flap-shadow`;
  const sideShadowId = `${uid}-side-shadow`;

  const scheduleTimer = React.useCallback((fn: () => void, delayMs: number) => {
    const id = setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, delayMs);
    timersRef.current.push(id);
  }, []);

  React.useEffect(() => {
    if (prefersReducedMotion) return undefined;

    // Restrained gold shimmer sweep right after the emerging letter settles
    scheduleTimer(() => {
      setShimmerKey((k) => k + 1);
    }, 950);

    return () => {
      timersRef.current.forEach((id) => clearTimeout(id));
      timersRef.current = [];
    };
  }, [prefersReducedMotion, scheduleTimer]);

  const handleSealPress = React.useCallback(() => {
    if (prefersReducedMotion) return;
    setIsPressed(true);
    setRippleKey((k) => k + 1);
    setShimmerKey((k) => k + 1);
    scheduleTimer(() => {
      setIsPressed(false);
    }, 180);
  }, [prefersReducedMotion, scheduleTimer]);

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0.01 : 0.58,
        delay: prefersReducedMotion ? 0 : 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ perspective: 1100 }}
      className={`relative w-full mx-auto flex flex-col items-center ${
        isCompact ? 'max-w-[500px]' : 'max-w-[740px]'
      }`}
    >
      {/* Back Pocket Interior (behind the emerging LaceLetterCard via DOM order) */}
      <div
        className={`pointer-events-none absolute left-0 right-0 ${
          isCompact
            ? 'bottom-[90px] sm:bottom-[104px] h-[132px] sm:h-[150px]'
            : 'bottom-[120px] sm:bottom-[138px] md:bottom-[148px] h-[175px] sm:h-[205px] md:h-[225px]'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 740 225" className="w-full h-full drop-shadow-lg" preserveAspectRatio="none">
          <defs>
            <linearGradient id={backGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4A1018" />
              <stop offset="100%" stopColor="#35090E" />
            </linearGradient>
          </defs>
          <EnvelopeFlap side="back" gradientId={backGradId} />
        </svg>
      </div>

      {/* Left Pocket Baby's-Breath Sprig & Right Pocket Floral Postage Stamp tucked inside pocket */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 z-[15] flex justify-between items-end ${
          isCompact ? 'bottom-[74px] sm:bottom-[86px] px-1.5 sm:px-3' : 'bottom-[102px] sm:bottom-[126px] px-2 sm:px-5'
        }`}
      >
        <svg
          viewBox="0 0 96 120"
          className={`${isCompact ? 'w-14 h-18 sm:w-18 sm:h-22' : 'w-20 h-24 sm:w-24 sm:h-28'} -rotate-[12deg] drop-shadow-[0_4px_10px_rgba(30,8,10,0.28)]`}
          fill="none"
        >
          <path d="M52 114C46 82 36 52 24 22" stroke="#536640" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M54 114C56 84 62 56 70 28" stroke="#62754D" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M46 78C32 62 20 50 10 38" stroke="#5E7049" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M56 72C68 58 78 46 86 34" stroke="#5E7049" strokeWidth="1.4" strokeLinecap="round" />
          <g fill="#FFFDF6" stroke="#C9A86A" strokeWidth="0.9">
            <circle cx="24" cy="22" r="5" /><circle cx="38" cy="30" r="4.2" /><circle cx="14" cy="36" r="4.5" />
            <circle cx="28" cy="48" r="4.8" /><circle cx="48" cy="42" r="4.5" /><circle cx="70" cy="28" r="4.8" />
            <circle cx="60" cy="48" r="4.2" /><circle cx="84" cy="36" r="4.4" /><circle cx="72" cy="58" r="4" />
            <circle cx="40" cy="64" r="4.2" />
          </g>
          <g fill="#E5C281">
            <circle cx="24" cy="22" r="1.6" /><circle cx="14" cy="36" r="1.5" /><circle cx="70" cy="28" r="1.6" />
            <circle cx="48" cy="42" r="1.5" /><circle cx="84" cy="36" r="1.4" />
          </g>
        </svg>

        <div
          className={`${
            isCompact ? 'w-12 h-14 sm:w-14 sm:h-16' : 'w-16 h-18 sm:w-20 sm:h-22'
          } rotate-[12deg] rounded-[3px] bg-[#FFFDF8] p-1 border border-dotted border-[#C9A86A] shadow-[0_6px_14px_rgba(32,12,14,0.28)]`}
        >
          <img
            src="/assets/editor/editor-stamp.svg"
            alt=""
            className="w-full h-full object-contain select-none"
          />
        </div>
      </div>

      {/* Emerging Lace-Edged Cream Letter */}
      {children}

      {/* Front Folded Burgundy Envelope Shell Overlapping Lower Letter */}
      <div
        className={`relative z-20 w-full burgundy-envelope-shell transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
          isCompact
            ? '-mt-[64px] sm:-mt-[74px] h-[142px] sm:h-[168px]'
            : '-mt-[92px] sm:-mt-[108px] md:-mt-[118px] h-[200px] sm:h-[242px] md:h-[272px]'
        }`}
      >
        <svg
          viewBox="0 0 740 272"
          className="pointer-events-none w-full h-full overflow-visible"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={pocketGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3A0A10" />
              <stop offset="100%" stopColor="#521219" />
            </linearGradient>
            <linearGradient id={leftGradId} x1="0" y1="0" x2="1" y2="0.8">
              <stop offset="0%" stopColor="#762129" />
              <stop offset="100%" stopColor="#58141B" />
            </linearGradient>
            <linearGradient id={rightGradId} x1="1" y1="0" x2="0" y2="0.8">
              <stop offset="0%" stopColor="#6B1C24" />
              <stop offset="100%" stopColor="#4D1117" />
            </linearGradient>
            <linearGradient id={bottomGradId} x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="#7E252E" />
              <stop offset="60%" stopColor="#651921" />
              <stop offset="100%" stopColor="#4C1017" />
            </linearGradient>
            <filter id={flapShadowId} x="-10%" y="-15%" width="120%" height="135%">
              <feDropShadow dx="0" dy="-4" stdDeviation="6" floodColor="#220508" floodOpacity="0.55" />
            </filter>
            <filter id={sideShadowId} x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#1E0407" floodOpacity="0.45" />
            </filter>
          </defs>

          {/* Envelope Inner Pocket Base */}
          <polygon points="0,36 370,170 740,36 740,272 0,272" fill={`url(#${pocketGradId})`} />

          {/* Folded Left, Right & Front Bottom Flaps */}
          <EnvelopeFlap side="left" gradientId={leftGradId} filterId={sideShadowId} />
          <EnvelopeFlap side="right" gradientId={rightGradId} filterId={sideShadowId} />
          <EnvelopeFlap side="bottom" gradientId={bottomGradId} filterId={flapShadowId} />

          {/* Antique-Gold Corner Filigree */}
          <g stroke="#C9A86A" strokeOpacity="0.65" fill="none" strokeWidth="1.2">
            <path d="M18,256 L18,230 M18,256 L44,256 M24,250 C24,240 30,234 40,234" />
            <path d="M722,256 L722,230 M722,256 L696,256 M716,250 C716,240 710,234 700,234" />
          </g>
        </svg>

        {/* Central Circular Burgundy Wax Seal with Gold Feather Emblem */}
        <div className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 z-30 flex items-center justify-center">
          {/* Tiny antique-gold accent specks near the wax seal */}
          {!prefersReducedMotion &&
            SEAL_MOTES.map((mote) => (
              <span
                key={mote.id}
                aria-hidden="true"
                className="seal-mote-twinkle pointer-events-none absolute rounded-full bg-[#F3DFB4]"
                style={
                  {
                    top: mote.top,
                    left: mote.left,
                    width: `${mote.size}px`,
                    height: `${mote.size}px`,
                    boxShadow: '0 0 6px rgba(217, 173, 92, 0.75)',
                    '--mote-dur': mote.dur,
                    '--mote-delay': mote.delay,
                    '--mote-dx': mote.dx,
                    '--mote-dy': mote.dy,
                  } as React.CSSProperties
                }
              />
            ))}

          {/* Expanding gold ripple on click */}
          {!prefersReducedMotion && rippleKey > 0 && (
            <span
              key={`ripple-${rippleKey}`}
              aria-hidden="true"
              className="wax-seal-ripple pointer-events-none absolute inset-0 rounded-full border-2 border-[#E5C281]/75"
            />
          )}

          <button
            type="button"
            onClick={handleSealPress}
            aria-label="Burgundy wax seal with gold feather emblem"
            className={`group relative rounded-full flex items-center justify-center overflow-hidden wax-seal-feather-shadow cursor-pointer transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.05] hover:shadow-[0_14px_28px_rgba(28,6,9,0.62)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#651921] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100 ${
              isCompact
                ? 'h-[60px] w-[60px] sm:h-[70px] sm:w-[70px]'
                : 'h-[80px] w-[80px] sm:h-[96px] sm:w-[96px] md:h-[106px] md:w-[106px]'
            } ${prefersReducedMotion ? '' : 'wax-seal-idle'} ${isPressed ? 'scale-[0.93]' : ''}`.trim()}
          >
            <WaxSeal
              variant="burgundy-feather"
              className="w-full h-full"
              aria-hidden="true"
            />

            {/* Restrained gold shimmer sweep across the seal */}
            {!prefersReducedMotion && shimmerKey > 0 && (
              <span
                key={`shimmer-${shimmerKey}`}
                aria-hidden="true"
                className="wax-seal-shimmer-sweep pointer-events-none absolute inset-0 rounded-full"
              />
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default VintageEnvelope;
