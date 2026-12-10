import { motion } from 'framer-motion';
import * as React from 'react';
import { useReducedMotion } from '../../hooks/useMedia';

export interface NewLetterInaugurationOverlayProps {
  isOpen: boolean;
  inaugurationKey: number;
  onComplete: () => void;
}

type InaugurationStage =
  | 'arrival'
  | 'seal'
  | 'seal-break'
  | 'opening'
  | 'emerging'
  | 'reveal'
  | 'completion';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const CHAPTER_HEADLINE = 'A New Chapter Begins';
const CHAPTER_WORDS = CHAPTER_HEADLINE.split(' ');

interface CrystalMote {
  id: number;
  kind: 'gold-crystal' | 'violet-mote' | 'burgundy-petal';
  xPercent: number;
  yPercent: number;
  dx: number;
  dy: number;
  size: number;
  rotateStart: number;
  rotateEnd: number;
  delay: number;
  duration: number;
}

/**
 * Curated delicate faceted champagne-gold crystals and subtle violet/burgundy accents
 * orbiting smoothly around the envelope without confetti-like clutter.
 */
const AMBIENT_CRYSTALS: CrystalMote[] = [
  { id: 1, kind: 'gold-crystal', xPercent: 18, yPercent: 28, dx: -14, dy: -22, size: 11, rotateStart: 0, rotateEnd: 38, delay: 0.3, duration: 4.8 },
  { id: 2, kind: 'violet-mote', xPercent: 82, yPercent: 24, dx: 16, dy: -18, size: 9, rotateStart: 12, rotateEnd: -28, delay: 0.7, duration: 5.1 },
  { id: 3, kind: 'gold-crystal', xPercent: 14, yPercent: 72, dx: -18, dy: -14, size: 10, rotateStart: 20, rotateEnd: 65, delay: 1.0, duration: 4.9 },
  { id: 4, kind: 'gold-crystal', xPercent: 86, yPercent: 68, dx: 18, dy: -24, size: 12, rotateStart: -15, rotateEnd: 30, delay: 0.5, duration: 5.2 },
  { id: 5, kind: 'burgundy-petal', xPercent: 26, yPercent: 16, dx: -22, dy: -16, size: 14, rotateStart: -10, rotateEnd: 24, delay: 1.2, duration: 4.6 },
  { id: 6, kind: 'gold-crystal', xPercent: 74, yPercent: 18, dx: 12, dy: -26, size: 9, rotateStart: 5, rotateEnd: -40, delay: 1.5, duration: 4.4 },
  { id: 7, kind: 'violet-mote', xPercent: 24, yPercent: 82, dx: -10, dy: -20, size: 8, rotateStart: 0, rotateEnd: 45, delay: 1.8, duration: 4.2 },
  { id: 8, kind: 'gold-crystal', xPercent: 76, yPercent: 80, dx: 14, dy: -18, size: 11, rotateStart: -20, rotateEnd: 25, delay: 1.4, duration: 4.7 },
];

const SEAL_CRYSTAL_RELEASE: Array<{
  id: number;
  kind: 'gold-crystal' | 'violet-mote' | 'burgundy-petal';
  angleDeg: number;
  distance: number;
  size: number;
  delay: number;
}> = [
  { id: 1, kind: 'gold-crystal', angleDeg: -148, distance: 86, size: 11, delay: 0.02 },
  { id: 2, kind: 'violet-mote', angleDeg: -118, distance: 98, size: 9, delay: 0.06 },
  { id: 3, kind: 'gold-crystal', angleDeg: -88, distance: 82, size: 12, delay: 0.04 },
  { id: 4, kind: 'burgundy-petal', angleDeg: -52, distance: 102, size: 14, delay: 0.08 },
  { id: 5, kind: 'gold-crystal', angleDeg: -22, distance: 88, size: 10, delay: 0.1 },
  { id: 6, kind: 'gold-crystal', angleDeg: 24, distance: 94, size: 11, delay: 0.05 },
  { id: 7, kind: 'violet-mote', angleDeg: 132, distance: 92, size: 9, delay: 0.09 },
  { id: 8, kind: 'burgundy-petal', angleDeg: 162, distance: 96, size: 14, delay: 0.07 },
];

function renderGemOrPetal(kind: CrystalMote['kind']) {
  if (kind === 'gold-crystal') {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full drop-shadow-[0_0_4px_rgba(228,201,130,0.45)]" fill="none">
        {/* Multi-faceted diamond crystal */}
        <polygon points="12,1.5 20.5,12 12,22.5 3.5,12" fill="#E4C982" stroke="#C6A052" strokeWidth="0.9" />
        <polygon points="12,1.5 16.2,12 12,22.5 7.8,12" fill="#FFF8E9" fillOpacity="0.45" />
        <line x1="3.5" y1="12" x2="20.5" y2="12" stroke="#FFF8E9" strokeWidth="0.65" strokeOpacity="0.65" />
      </svg>
    );
  }
  if (kind === 'violet-mote') {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full" fill="none">
        <polygon points="12,2 19,12 12,22 5,12" fill="#9C78A9" fillOpacity="0.85" stroke="#E4C982" strokeWidth="0.7" strokeOpacity="0.7" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" fill="none">
      <path
        d="M12 3C16.5 5.2 18.8 10.6 17.2 16C15.6 20 11.4 21.2 8.2 18.9C5.4 16.9 4.8 11.2 8.3 6.8C9.7 5.1 10.9 3.7 12 3Z"
        fill="#64213F"
        fillOpacity="0.92"
        stroke="#C6A052"
        strokeWidth="0.75"
        strokeOpacity="0.55"
      />
    </svg>
  );
}

/**
 * Rich multi-layered burgundy-plum wax seal with prominent heart engraving and antique-gold rim.
 */
const HeartWaxSealGraphic: React.FC<{ uid: string; cracked?: boolean }> = ({
  uid,
  cracked = false,
}) => (
  <svg
    viewBox="0 0 120 120"
    className="h-[62px] w-[62px] sm:h-[72px] sm:w-[72px] drop-shadow-[0_6px_14px_rgba(38,13,50,0.5)]"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id={`${uid}-seal-outer`} cx="32%" cy="26%" r="74%">
        <stop offset="0%" stopColor="#9A315A" />
        <stop offset="48%" stopColor="#64213F" />
        <stop offset="100%" stopColor="#320C21" />
      </radialGradient>
      <radialGradient id={`${uid}-seal-well`} cx="36%" cy="30%" r="68%">
        <stop offset="0%" stopColor="#7C264C" />
        <stop offset="70%" stopColor="#521633" />
        <stop offset="100%" stopColor="#2E091E" />
      </radialGradient>
      <linearGradient id={`${uid}-seal-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFF8E9" />
        <stop offset="45%" stopColor="#E4C982" />
        <stop offset="100%" stopColor="#9A7632" />
      </linearGradient>
    </defs>

    {/* Sculpted organic burgundy-plum melted wax contour */}
    <path
      d="M60 5C70 5 79 9 87 13C95 17 104 23 109 32C114 41 115 51 114 61C114 71 111 81 105 90C99 99 90 106 80 110C70 114 59 115 48 113C37 112 27 108 20 100C12 92 7 81 5 70C3 59 5 48 9 38C13 28 20 19 29 13C38 7 49 5 60 5Z"
      fill={`url(#${uid}-seal-outer)`}
      stroke="#260D32"
      strokeWidth="2.2"
    />
    {/* Subtle outer metallic-gold highlight rim */}
    <circle
      cx="60"
      cy="60"
      r="46"
      fill="none"
      stroke={`url(#${uid}-seal-gold)`}
      strokeOpacity="0.45"
      strokeWidth="1.2"
    />
    {/* Recessed wax press basin */}
    <circle
      cx="60"
      cy="60"
      r="39"
      fill={`url(#${uid}-seal-well)`}
      stroke="#29091B"
      strokeWidth="2"
    />
    <circle
      cx="60"
      cy="60"
      r="33.5"
      fill="none"
      stroke={`url(#${uid}-seal-gold)`}
      strokeWidth="1.4"
      strokeOpacity="0.92"
    />
    {/* Engraved antique-gold heart center */}
    <path
      d="M60 80.5C60 80.5 39.5 67 39.5 52.8C39.5 45.8 44.8 40.5 51.3 40.5C55.2 40.5 58.3 42.6 60 45.8C61.7 42.6 64.8 40.5 68.7 40.5C75.2 40.5 80.5 45.8 80.5 52.8C80.5 67 60 80.5 60 80.5Z"
      fill="#762445"
      stroke={`url(#${uid}-seal-gold)`}
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
    <path
      d="M46 51C46.5 47 49.5 44.5 53 44.5"
      fill="none"
      stroke="rgba(255, 248, 233, 0.45)"
      strokeWidth="1.5"
      strokeLinecap="round"
    />

    {cracked && (
      <path
        d="M43 32 L57 52 L53 67 L74 88"
        fill="none"
        stroke="#E4C982"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
  </svg>
);

const STAGE_SUBTITLES: Record<InaugurationStage, string> = {
  arrival: 'Something beautiful is about to begin...',
  seal: 'Breaking the wax seal...',
  'seal-break': 'Breaking the wax seal...',
  opening: 'Unfolding your fresh parchment...',
  emerging: 'Unfolding your fresh parchment...',
  reveal: 'A gentle promise written on fresh paper...',
  completion: 'Your new LoveLet is ready.',
};

/**
 * 5-stage Royal Plum & Gold cinematic inauguration ceremony ("The Birth of a New Letter").
 * Uses a single fixed centered coordinate system so envelope, wax seal, emerging sheet,
 * and final foreground parchment card align cleanly across all viewports.
 */
const NewLetterInaugurationOverlay: React.FC<NewLetterInaugurationOverlayProps> = ({
  isOpen,
  inaugurationKey,
  onComplete,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const uid = React.useId().replace(/:/g, '-');
  const [stage, setStage] = React.useState<InaugurationStage>('arrival');
  const onCompleteRef = React.useRef(onComplete);
  const timersRef = React.useRef<number[]>([]);

  React.useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  React.useEffect(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    if (!isOpen || inaugurationKey === 0) {
      setStage('arrival');
      return undefined;
    }

    if (prefersReducedMotion) {
      setStage('completion');
      const doneTimer = window.setTimeout(() => {
        onCompleteRef.current();
      }, 480);
      timersRef.current.push(doneTimer);
      return () => {
        timersRef.current.forEach((id) => window.clearTimeout(id));
        timersRef.current = [];
      };
    }

    setStage('arrival');

    const schedule = (next: InaugurationStage, ms: number) => {
      const id = window.setTimeout(() => setStage(next), ms);
      timersRef.current.push(id);
    };

    // Unhurried ~8.2s 5-stage ceremony:
    // Stage 1 (0 - 1.55s): Arrival + "Something beautiful is about to begin..."
    // Stage 2 (1.55 - 3.1s): Wax seal focus, shimmer, fracture & crystal release + "Breaking the wax seal..."
    // Stage 3 (3.1 - 5.05s): 3D flap hinges backwards + parchment slides upward out of pocket
    // Stage 4 (5.05 - 7.05s): Perfectly centered parchment card unveils "A New Chapter Begins"
    // Stage 5 (7.05 - 8.2s): "Your new LoveLet is ready." + soft gold dissolve into live editor
    schedule('seal', 1550);
    schedule('seal-break', 2450);
    schedule('opening', 3100);
    schedule('emerging', 3750);
    schedule('reveal', 5050);
    schedule('completion', 7050);

    const completeTimer = window.setTimeout(() => {
      onCompleteRef.current();
    }, 8200);
    timersRef.current.push(completeTimer);

    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [isOpen, inaugurationKey, prefersReducedMotion]);

  if (!isOpen || inaugurationKey === 0) {
    return null;
  }

  const isSealIntact = stage === 'arrival' || stage === 'seal';
  const isSealBrokenOrLater =
    stage === 'seal-break' ||
    stage === 'opening' ||
    stage === 'emerging' ||
    stage === 'reveal' ||
    stage === 'completion';
  const isFlapOpen =
    stage === 'opening' ||
    stage === 'emerging' ||
    stage === 'reveal' ||
    stage === 'completion';
  const isSheetSlidingOut = stage === 'emerging';
  const isForegroundReveal = stage === 'reveal' || stage === 'completion';
  const isCompletion = stage === 'completion';

  let charIndex = 0;

  return (
    <motion.div
      key={`inauguration-${inaugurationKey}`}
      id="new-letter-inauguration-overlay"
      data-testid="new-letter-inauguration"
      data-stage={stage}
      data-flap-open={isFlapOpen ? 'true' : 'false'}
      data-reduced-motion={prefersReducedMotion ? 'true' : 'false'}
      role="status"
      aria-live="polite"
      aria-label="Inaugurating a new blank letter"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: prefersReducedMotion ? 0.16 : 0.75, ease: EASE_OUT }}
      className="fixed inset-0 z-[45] flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_45%,rgba(64,20,73,0.84)_0%,rgba(38,13,50,0.92)_64%,rgba(22,7,30,0.96)_100%)] backdrop-blur-[5px] p-4 sm:p-8 select-none overflow-hidden"
    >
      {prefersReducedMotion ? (
        <motion.div
          initial={{ opacity: 0.75 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="parchment-letter-sheet relative w-full max-w-sm rounded-2xl border border-[#C6A052]/90 bg-[#FFF8E9] px-7 py-8 text-center shadow-[0_24px_60px_rgba(38,13,50,0.55)]"
        >
          <div
            className="pointer-events-none absolute inset-[6px] rounded-[13px] border border-[#E4C982]/85"
            aria-hidden="true"
          />
          <p className="font-cormorant italic text-2xl font-semibold text-[#64213F]">
            {CHAPTER_HEADLINE}
          </p>
          <p className="mt-2 font-label text-xs font-medium text-[#260D32]">
            Your new LoveLet is ready.
          </p>
        </motion.div>
      ) : (
        <div className="relative flex flex-col items-center justify-center w-full max-w-[540px]">
          {/* Warm Champagne-Gold Ambient Halo Behind Stage Center */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{
              opacity: isForegroundReveal ? 0.62 : 0.78,
              scale: isForegroundReveal ? 1.15 : 1,
            }}
            transition={{ duration: 1.1, ease: EASE_OUT }}
            style={{ willChange: 'transform, opacity' }}
            className="pointer-events-none absolute inset-0 m-auto h-[340px] w-[340px] sm:h-[460px] sm:w-[460px] rounded-full bg-[radial-gradient(circle,rgba(228,201,130,0.34)_0%,rgba(198,160,82,0.16)_46%,transparent_72%)]"
          />

          {/* Subtle Faceted Golden Crystals & Royal Plum/Lavender Motes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-visible"
          >
            {AMBIENT_CRYSTALS.map((mote) => (
              <motion.span
                key={mote.id}
                initial={{ opacity: 0, x: 0, y: 0, rotate: mote.rotateStart, scale: 0.6 }}
                animate={{
                  opacity: [0, 0.85, 0.65, 0],
                  x: [0, mote.dx * 0.5, mote.dx],
                  y: [0, mote.dy * 0.5, mote.dy],
                  rotate: [mote.rotateStart, mote.rotateEnd],
                  scale: [0.6, 1.05, 0.75],
                }}
                transition={{
                  duration: mote.duration,
                  delay: mote.delay,
                  repeat: Infinity,
                  repeatType: 'mirror',
                  ease: 'easeInOut',
                }}
                style={{
                  left: `${mote.xPercent}%`,
                  top: `${mote.yPercent}%`,
                  width: mote.size,
                  height: mote.size,
                  willChange: 'transform, opacity',
                }}
                className="absolute"
              >
                {renderGemOrPetal(mote.kind)}
              </motion.span>
            ))}
          </div>

          {/* Single Stable Centered Stage Box (Envelope & Card Share Identical Horizontal + Vertical Origin) */}
          <div
            className="relative w-[308px] sm:w-[432px] h-[252px] sm:h-[316px] flex items-center justify-center"
            style={{ perspective: '1200px' }}
          >
            {/* ENVELOPE LAYER (Centered via absolute inset-0 m-auto) */}
            <motion.div
              data-testid="inauguration-envelope"
              initial={{ opacity: 0, scale: 0.82, y: 28, rotateX: 11, rotateY: -3 }}
              animate={{
                opacity: isForegroundReveal ? 0 : 1,
                scale: isForegroundReveal ? 0.92 : stage === 'seal' ? 1.02 : 1,
                y: isForegroundReveal ? 36 : isSheetSlidingOut ? 18 : 0,
                rotateX: 0,
                rotateY: 0,
              }}
              transition={{
                duration: isForegroundReveal ? 0.75 : 1.05,
                ease: EASE_OUT,
              }}
              style={{
                willChange: 'transform, opacity',
                transformStyle: 'preserve-3d',
              }}
              className="absolute inset-0 m-auto w-[300px] sm:w-[410px] h-[196px] sm:h-[268px] overflow-visible"
            >
              {/* 1. Envelope Inner Ivory-Parchment Chamber Lining (z-1) */}
              <div
                className="absolute inset-0 z-[1] rounded-2xl border border-[#C6A052]/90 bg-[linear-gradient(180deg,#EDE0C8_0%,#FBF2E1_100%)] shadow-[0_26px_64px_rgba(38,13,50,0.62)]"
                aria-hidden="true"
              >
                <div className="pointer-events-none absolute inset-[6px] rounded-[12px] border border-[#E4C982]/70" />
              </div>

              {/* 2. Physically Hinged Top Parchment Envelope Flap */}
              {/* Apex sits mathematically at (205, 136) => 50% horizontal, 50.75% vertical */}
              <motion.div
                aria-hidden="true"
                initial={{ rotateX: 0 }}
                animate={{ rotateX: isFlapOpen ? -175 : 0 }}
                transition={{ duration: 0.85, ease: EASE_OUT }}
                style={{
                  transformOrigin: 'top center',
                  zIndex: isFlapOpen ? 3 : 26,
                  willChange: 'transform',
                }}
                className="pointer-events-none absolute left-0 right-0 top-0 h-[55.5%]"
              >
                <svg
                  viewBox="0 0 410 149"
                  className="w-full h-full overflow-visible"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id={`${uid}-top-flap`} x1="0.5" y1="0" x2="0.5" y2="1">
                      <stop offset="0%" stopColor="#FFF8E9" />
                      <stop offset="68%" stopColor="#F5E5C8" />
                      <stop offset="100%" stopColor="#E6CE9E" />
                    </linearGradient>
                    <filter id={`${uid}-flap-shadow`} x="-10%" y="-10%" width="120%" height="135%">
                      <feDropShadow
                        dx="0"
                        dy="4"
                        stdDeviation="4.5"
                        floodColor="#260D32"
                        floodOpacity="0.28"
                      />
                    </filter>
                  </defs>
                  <path
                    d="M 10 0 L 400 0 Q 410 0 407 8 L 222 130 Q 205 141 188 130 L 3 8 Q 0 0 10 0 Z"
                    fill={`url(#${uid}-top-flap)`}
                    filter={isFlapOpen ? undefined : `url(#${uid}-flap-shadow)`}
                    stroke="#C6A052"
                    strokeOpacity="0.88"
                    strokeWidth="1.25"
                  />
                  <path
                    d="M 24 7 L 194 120 Q 205 127 216 120 L 386 7"
                    fill="none"
                    stroke="#E4C982"
                    strokeOpacity="0.65"
                    strokeWidth="0.95"
                  />
                </svg>
              </motion.div>

              {/* 3. Front Folded Ivory-Parchment Envelope Pocket (Left, Right & Curved Bottom Intersection at 50%, 50.75%) */}
              <div className="pointer-events-none absolute inset-0 z-[20] rounded-2xl overflow-hidden">
                <svg
                  viewBox="0 0 410 268"
                  className="w-full h-full"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={`${uid}-side-left`} x1="0" y1="0" x2="1" y2="0.8">
                      <stop offset="0%" stopColor="#FAF0DC" />
                      <stop offset="100%" stopColor="#EAD6B4" />
                    </linearGradient>
                    <linearGradient id={`${uid}-side-right`} x1="1" y1="0" x2="0" y2="0.8">
                      <stop offset="0%" stopColor="#F8ECDA" />
                      <stop offset="100%" stopColor="#E6CFA9" />
                    </linearGradient>
                    <linearGradient id={`${uid}-bottom-pocket`} x1="0.5" y1="0" x2="0.5" y2="1">
                      <stop offset="0%" stopColor="#FFF8E9" />
                      <stop offset="65%" stopColor="#F4E3C5" />
                      <stop offset="100%" stopColor="#E7CFA3" />
                    </linearGradient>
                    <filter id={`${uid}-pocket-shadow`} x="-10%" y="-15%" width="120%" height="135%">
                      <feDropShadow
                        dx="0"
                        dy="-2.5"
                        stdDeviation="3.5"
                        floodColor="#260D32"
                        floodOpacity="0.2"
                      />
                    </filter>
                  </defs>

                  <polygon
                    points="0,4 205,138 0,264"
                    fill={`url(#${uid}-side-left)`}
                    stroke="#C6A052"
                    strokeOpacity="0.55"
                    strokeWidth="1"
                  />
                  <polygon
                    points="410,4 205,138 410,264"
                    fill={`url(#${uid}-side-right)`}
                    stroke="#C6A052"
                    strokeOpacity="0.55"
                    strokeWidth="1"
                  />
                  <path
                    d="M 0 268 L 185 128 Q 205 113 225 128 L 410 268 Z"
                    fill={`url(#${uid}-bottom-pocket)`}
                    filter={`url(#${uid}-pocket-shadow)`}
                    stroke="#C6A052"
                    strokeOpacity="0.78"
                    strokeWidth="1.2"
                  />

                  {/* Subtle Gold Edge Filigree */}
                  <g stroke="#C6A052" strokeOpacity="0.65" fill="none" strokeWidth="1.05">
                    <path d="M 18 250 L 18 222 M 18 250 L 46 250" />
                    <path d="M 392 250 L 392 222 M 392 250 L 364 250" />
                  </g>
                </svg>
              </div>

              {/* 4. Exact Relative Center Seal Mount — Static Flex Anchor Prevents Framer Transform from Overwriting CSS Translate */}
              <div
                data-testid="inauguration-wax-seal-anchor"
                className="pointer-events-none absolute inset-x-0 z-[32] flex justify-center"
                style={{ top: '50.75%' }}
              >
                <div className="-translate-y-1/2 relative flex items-center justify-center">
                  {isSealIntact && (
                    <motion.div
                      data-testid="inauguration-wax-seal"
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{
                        scale: stage === 'seal' ? 1.07 : 1,
                        opacity: 1,
                      }}
                      transition={{ duration: 0.55, ease: EASE_OUT }}
                      style={{ willChange: 'transform, opacity' }}
                      className="relative flex items-center justify-center"
                    >
                      {stage === 'seal' && (
                        <motion.span
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: [0.3, 0.92, 0.45], scale: [0.92, 1.28, 1.38] }}
                          transition={{ duration: 0.9, ease: EASE_OUT }}
                          className="absolute h-20 w-20 rounded-full bg-[radial-gradient(circle,rgba(228,201,130,0.62)_0%,transparent_72%)]"
                        />
                      )}
                      <div className="relative overflow-hidden rounded-full">
                        <HeartWaxSealGraphic uid={uid} />
                        {stage === 'seal' && (
                          <motion.span
                            initial={{ x: '-120%', opacity: 0 }}
                            animate={{ x: '130%', opacity: [0, 0.88, 0] }}
                            transition={{ duration: 0.72, ease: EASE_OUT }}
                            style={{ willChange: 'transform, opacity' }}
                            className="pointer-events-none absolute inset-0 -skew-x-12 bg-[linear-gradient(90deg,transparent_0%,rgba(255,248,233,0.72)_50%,transparent_100%)]"
                          />
                        )}
                      </div>
                    </motion.div>
                  )}

                  {isSealBrokenOrLater && (
                    <div className="relative flex items-center justify-center">
                      {stage === 'seal-break' && (
                        <motion.div
                          initial={{ opacity: 1, scale: 1.07 }}
                          animate={{ opacity: 0, scale: 0.4 }}
                          transition={{ duration: 0.48, ease: EASE_OUT }}
                          style={{ willChange: 'transform, opacity' }}
                        >
                          <HeartWaxSealGraphic uid={`${uid}-crack`} cracked />
                        </motion.div>
                      )}

                      {SEAL_CRYSTAL_RELEASE.map((crystal) => {
                        const rad = (crystal.angleDeg * Math.PI) / 180;
                        const dx = Math.cos(rad) * crystal.distance;
                        const dy = Math.sin(rad) * crystal.distance;
                        return (
                          <motion.span
                            key={crystal.id}
                            initial={{ opacity: 0, x: 0, y: 0, scale: 0.35 }}
                            animate={{
                              opacity: [0, 0.96, 0.8, 0],
                              x: [0, dx * 0.55, dx],
                              y: [0, dy * 0.55, dy],
                              scale: [0.35, 1.05, 0.75],
                              rotate: [0, 40],
                            }}
                            transition={{
                              duration: 1.45,
                              delay: crystal.delay,
                              ease: EASE_OUT,
                            }}
                            style={{
                              width: crystal.size,
                              height: crystal.size,
                              willChange: 'transform, opacity',
                            }}
                            className="absolute"
                          >
                            {renderGemOrPetal(crystal.kind)}
                          </motion.span>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* 5. Initial Parchment Sheet Sliding Upward Out of Open Inner Chamber (z-14 between lining & front pocket) */}
              {isSheetSlidingOut && (
                <motion.div
                  data-testid="inauguration-emerging-sheet"
                  initial={{ opacity: 0, y: 66, scale: 0.85 }}
                  animate={{ opacity: 1, y: -58, scale: 0.96 }}
                  transition={{ duration: 0.95, ease: EASE_OUT }}
                  style={{ willChange: 'transform, opacity' }}
                  className="parchment-letter-sheet pointer-events-none absolute inset-x-5 sm:inset-x-6 top-2 z-[14] h-[176px] sm:h-[228px] rounded-xl border border-[#C6A052]/95 bg-[#FFF8E9] px-6 py-5 shadow-[0_18px_40px_rgba(38,13,50,0.4)]"
                >
                  <div
                    className="pointer-events-none absolute inset-[6px] rounded-[9px] border border-[#E4C982]/85"
                    aria-hidden="true"
                  />
                  <div className="mt-4 flex flex-col items-center opacity-60">
                    <span className="h-px w-20 bg-[#C6A052]" />
                    <span className="my-2 text-xs text-[#64213F]">♡</span>
                    <span className="h-px w-28 bg-[#C6A052]/75" />
                  </div>
                </motion.div>
              )}
            </motion.div>

            {/* 6. FOREGROUND REVEAL CARD — Perfectly Centered at Stage Geometric Origin (inset-0 m-auto) */}
            {isForegroundReveal && (
              <div className="absolute inset-0 z-[40] flex items-center justify-center">
                <motion.div
                  data-testid="inauguration-emerging-sheet"
                  initial={{ opacity: 0.9, y: -14, scale: 0.9 }}
                  animate={{
                    opacity: isCompletion ? 0.96 : 1,
                    y: 0,
                    scale: 1,
                  }}
                  transition={{ duration: 0.85, ease: EASE_OUT }}
                  style={{ willChange: 'transform, opacity' }}
                  className="parchment-letter-sheet relative w-[304px] sm:w-[432px] rounded-2xl border border-[#C6A052]/95 bg-[#FFF8E9] px-6 sm:px-10 py-10 sm:py-12 shadow-[0_28px_72px_rgba(38,13,50,0.62)] overflow-hidden text-center"
                >
                  {/* Double Antique & Champagne Gold Paper Border */}
                  <div
                    className="pointer-events-none absolute inset-[7px] rounded-[12px] border border-[#E4C982]/90"
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute inset-[11px] rounded-[9px] border border-[#C6A052]/28"
                    aria-hidden="true"
                  />

                  {/* Delicate Restrained Botanical Accents on Diagonal Corners */}
                  <motion.svg
                    viewBox="0 0 80 60"
                    initial={{ opacity: 0, scale: 0.86 }}
                    animate={{ opacity: 0.88, scale: 1 }}
                    transition={{ duration: 0.65, delay: 0.2, ease: EASE_OUT }}
                    className="pointer-events-none absolute top-2.5 right-3 h-10 w-12 sm:h-12 sm:w-14"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M16 44C30 34 46 22 66 12" stroke="#64213F" strokeWidth="1" strokeOpacity="0.65" />
                    <ellipse cx="38" cy="28" rx="6.5" ry="2.8" transform="rotate(-24 38 28)" fill="#BCCBA9" stroke="#647452" strokeWidth="0.7" />
                    <ellipse cx="52" cy="20" rx="5.5" ry="2.4" transform="rotate(-12 52 20)" fill="#C9D7BE" stroke="#647452" strokeWidth="0.7" />
                    <circle cx="62" cy="14" r="3" fill="#9C78A9" stroke="#64213F" strokeWidth="0.7" />
                  </motion.svg>

                  <motion.svg
                    viewBox="0 0 80 60"
                    initial={{ opacity: 0, scale: 0.86 }}
                    animate={{ opacity: 0.88, scale: 1 }}
                    transition={{ duration: 0.65, delay: 0.28, ease: EASE_OUT }}
                    className="pointer-events-none absolute bottom-2.5 left-3 h-10 w-12 sm:h-12 sm:w-14 rotate-180"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M16 44C30 34 46 22 66 12" stroke="#64213F" strokeWidth="1" strokeOpacity="0.65" />
                    <ellipse cx="38" cy="28" rx="6.5" ry="2.8" transform="rotate(-24 38 28)" fill="#BCCBA9" stroke="#647452" strokeWidth="0.7" />
                    <circle cx="62" cy="14" r="3" fill="#9C78A9" stroke="#64213F" strokeWidth="0.7" />
                  </motion.svg>

                  {/* Soft Warm Golden Light Sweep Across Foreground Parchment */}
                  <motion.div
                    aria-hidden="true"
                    initial={{ x: '-130%', opacity: 0 }}
                    animate={{ x: ['-130%', '140%'], opacity: [0, 0.72, 0] }}
                    transition={{ duration: 1.15, delay: 0.28, ease: EASE_OUT }}
                    style={{ willChange: 'transform, opacity' }}
                    className="pointer-events-none absolute inset-y-0 w-2/3 -skew-x-12 bg-[linear-gradient(90deg,transparent_0%,rgba(228,201,130,0.52)_50%,transparent_100%)]"
                  />

                  {/* Deep Royal-Plum Burgundy Headline Revealed Gradually Character by Character */}
                  <p
                    aria-label={CHAPTER_HEADLINE}
                    className="relative z-10 font-cormorant italic font-semibold text-[27px] sm:text-[36px] leading-snug text-[#401449] tracking-[0.015em]"
                  >
                    {CHAPTER_WORDS.map((word, wIdx) => (
                      <React.Fragment key={`${word}-${wIdx}`}>
                        <span className="inline-block whitespace-nowrap" aria-hidden="true">
                          {Array.from(word).map((ch, cIdx) => {
                            const idx = charIndex++;
                            return (
                              <motion.span
                                key={`${wIdx}-${cIdx}`}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  duration: 0.34,
                                  delay: 0.22 + idx * 0.042,
                                  ease: EASE_OUT,
                                }}
                                className="inline-block"
                              >
                                {ch}
                              </motion.span>
                            );
                          })}
                        </span>
                        {wIdx < CHAPTER_WORDS.length - 1 ? ' ' : null}
                      </React.Fragment>
                    ))}
                  </p>

                  {/* Antique-Gold Engraved Heart Motif Underneath */}
                  <motion.div
                    initial={{ opacity: 0, scaleX: 0.7 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    transition={{ duration: 0.55, delay: 0.95, ease: EASE_OUT }}
                    className="relative z-10 mx-auto mt-4 flex items-center justify-center gap-3 max-w-[170px]"
                    aria-hidden="true"
                  >
                    <span className="h-px flex-1 bg-[#C6A052]/80" />
                    <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#C6A052]" fill="currentColor">
                      <path d="M12 20.6C12 20.6 4 15 4 9.2C4 6.5 6.1 4.5 8.6 4.5C10.1 4.5 11.4 5.3 12 6.5C12.6 5.3 13.9 4.5 15.4 4.5C17.9 4.5 20 6.5 20 9.2C20 15 12 20.6 12 20.6Z" />
                    </svg>
                    <span className="h-px flex-1 bg-[#C6A052]/80" />
                  </motion.div>

                  {/* Final Gentle Gold Shimmer Flourish on Completion */}
                  {isCompletion && (
                    <motion.p
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.45, ease: EASE_OUT }}
                      className="relative z-10 mt-4 font-headline text-sm sm:text-base font-medium text-[#64213F]"
                    >
                      Crafted with care on LoveLet ✦
                    </motion.p>
                  )}
                </motion.div>
              </div>
            )}
          </div>

          {/* High-Contrast Champagne-Ivory Stage Subtitle with Subtle Deep-Plum Vignette Backdrop */}
          <div className="mt-6 sm:mt-8 min-h-[56px] flex items-center justify-center px-2">
            <motion.p
              key={STAGE_SUBTITLES[stage]}
              data-testid="inauguration-subtitle"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
              className="rounded-full border border-[#C6A052]/35 bg-[#260D32]/72 px-6 py-2 text-center font-cormorant italic font-medium text-[20px] sm:text-[24px] leading-snug text-[#FFF8E9] tracking-wide shadow-[0_8px_24px_rgba(14,4,20,0.65)]"
            >
              {STAGE_SUBTITLES[stage]}
            </motion.p>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default NewLetterInaugurationOverlay;
