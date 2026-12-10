import { AnimatePresence, motion } from 'framer-motion';
import { Lock, RotateCcw } from 'lucide-react';
import * as React from 'react';
import { useReducedMotion } from '../hooks/useMedia';
import CelebrationBurst from './ui/CelebrationBurst';
import WaxSeal from './ui/WaxSeal';

export type EnvelopeVisualStage =
  | 'closed'
  | 'breaking-seal'
  | 'flap-opening'
  | 'letter-rising'
  | 'letter-settling'
  | 'opened'
  | 'letter-folding'
  | 'letter-sliding'
  | 'flap-closing'
  | 'stamping-seal';

export interface EnvelopeProps {
  recipientName?: string;
  letterTitle?: string;
  message?: string;
  closingSignature?: string;
  templateId?: string;
  envelopeColor?: string;
  waxSealColor?: string;
  /** When true (used on RecipientLetter page), keeps clean emerging parchment card until parent transitions to full multi-page sheet. */
  hideOpenedCard?: boolean;
  onLetterReveal?: () => void;
  onClose?: () => void;
  onStageChange?: (stage: EnvelopeVisualStage, hasJustSealed: boolean) => void;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const ENVELOPE_BODY_HEIGHT = 260;
const ENVELOPE_CLOSURE_Y = 132;
const ENVELOPE_CLOSURE_Y_PERCENT = (ENVELOPE_CLOSURE_Y / ENVELOPE_BODY_HEIGHT) * 100;

const SEAL_ACCENT_MOTES = [
  { id: 1, x: -18, y: -15, color: '#E7C98A', size: 4 },
  { id: 2, x: 19, y: -12, color: '#76242B', size: 3.5 },
  { id: 3, x: 17, y: 17, color: '#D4AF6A', size: 4 },
  { id: 4, x: -16, y: 16, color: '#9E2A30', size: 3.5 },
] as const;

const Envelope = React.memo(
  ({
    recipientName,
    letterTitle,
    message,
    closingSignature,
    templateId = 'birthday',
    hideOpenedCard = false,
    onLetterReveal,
    onClose,
    onStageChange,
  }: EnvelopeProps) => {
    const prefersReducedMotion = useReducedMotion();
    const uid = React.useId().replace(/:/g, '-');

    const [stage, setStage] = React.useState<EnvelopeVisualStage>('closed');
    const [isFlapPastHalf, setIsFlapPastHalf] = React.useState(false);
    const [burstKey, setBurstKey] = React.useState(0);
    const [sealShimmerKey, setSealShimmerKey] = React.useState(0);
    const [hasJustSealed, setHasJustSealed] = React.useState(false);

    const timersRef = React.useRef<Array<ReturnType<typeof setTimeout>>>([]);
    const isMountedRef = React.useRef(true);

    const clearTimers = React.useCallback(() => {
      timersRef.current.forEach((id) => clearTimeout(id));
      timersRef.current = [];
    }, []);

    React.useEffect(() => {
      isMountedRef.current = true;
      return () => {
        isMountedRef.current = false;
        clearTimers();
      };
    }, [clearTimers]);

    React.useEffect(() => {
      onStageChange?.(stage, hasJustSealed);
    }, [stage, hasJustSealed, onStageChange]);

    const scheduleStep = React.useCallback((fn: () => void, delayMs: number) => {
      const id = setTimeout(() => {
        timersRef.current = timersRef.current.filter((t) => t !== id);
        if (isMountedRef.current) {
          fn();
        }
      }, delayMs);
      timersRef.current.push(id);
    }, []);

    const t = React.useCallback(
      (ms: number) => (prefersReducedMotion ? 25 : ms),
      [prefersReducedMotion]
    );

    const isBusy = stage !== 'closed' && stage !== 'opened';
    const isSealedInteractive = stage === 'closed';
    const isApology = templateId === 'apology';
    const displayRecipient = recipientName?.trim() || 'My dearest';
    const displayMessage =
      message?.trim() || 'Your heartfelt message will appear here once written.';

    const runOpenSequence = React.useCallback(() => {
      clearTimers();
      setHasJustSealed(false);
      setIsFlapPastHalf(false);
      setStage('breaking-seal');

      scheduleStep(() => {
        setStage('flap-opening');
        scheduleStep(() => {
          setIsFlapPastHalf(true);
        }, t(560));

        scheduleStep(() => {
          setIsFlapPastHalf(true);
          setStage('letter-rising');
          scheduleStep(() => {
            setStage('letter-settling');
            scheduleStep(() => {
              setStage('opened');
              onLetterReveal?.();
            }, t(700));
          }, t(1500));
        }, t(1450));
      }, t(1150));
    }, [clearTimers, onLetterReveal, scheduleStep, t]);

    const handleOpen = React.useCallback(() => {
      if (isBusy || stage !== 'closed') return;
      runOpenSequence();
    }, [isBusy, runOpenSequence, stage]);

    const handleSealLetter = React.useCallback(() => {
      if (isBusy || stage !== 'opened') return;
      clearTimers();
      setHasJustSealed(false);
      setIsFlapPastHalf(true);
      setStage('letter-folding');

      scheduleStep(() => {
        setStage('letter-sliding');
        scheduleStep(() => {
          setStage('flap-closing');
          scheduleStep(() => {
            setIsFlapPastHalf(false);
          }, t(180));
          scheduleStep(() => {
            setStage('stamping-seal');
            setSealShimmerKey((k) => k + 1);
            scheduleStep(() => {
              setStage('closed');
              setHasJustSealed(true);
              setBurstKey((k) => k + 1);
              onClose?.();
            }, t(360));
          }, t(420));
        }, t(400));
      }, t(320));
    }, [clearTimers, isBusy, onClose, scheduleStep, stage, t]);

    const handleReplay = React.useCallback(() => {
      if (isBusy) return;
      clearTimers();
      setHasJustSealed(false);
      setIsFlapPastHalf(false);
      setStage('closed');
      scheduleStep(() => {
        runOpenSequence();
      }, t(220));
    }, [clearTimers, isBusy, runOpenSequence, scheduleStep, t]);

    // Derived 3D geometry & visibility flags
    const isFlapOpen =
      stage === 'flap-opening' ||
      stage === 'letter-rising' ||
      stage === 'letter-settling' ||
      stage === 'opened' ||
      stage === 'letter-folding' ||
      stage === 'letter-sliding';

    const isFlapBehindPocket =
      (stage === 'flap-opening' && isFlapPastHalf) ||
      stage === 'letter-rising' ||
      stage === 'letter-settling' ||
      stage === 'opened' ||
      stage === 'letter-folding' ||
      stage === 'letter-sliding';

    const showPocketLetter =
      stage === 'flap-opening' ||
      stage === 'letter-rising' ||
      stage === 'letter-settling' ||
      (hideOpenedCard && stage === 'opened') ||
      stage === 'letter-folding' ||
      stage === 'letter-sliding';

    const showSeal =
      stage === 'closed' || stage === 'breaking-seal' || stage === 'stamping-seal';

    const pocketLetterDuration =
      stage === 'letter-settling' ? (prefersReducedMotion ? 0.02 : 0.7) : prefersReducedMotion ? 0.02 : 1.5;

    // The sheet shares the envelope's center axis and moves only along its vertical fold.
    const getPocketLetterAnimate = () => {
      switch (stage) {
        case 'flap-opening':
          return { y: 48, opacity: 0.4 };
        case 'letter-rising':
          return { y: -112, opacity: 1 };
        case 'letter-settling':
          return { y: -120, opacity: 1 };
        case 'opened':
          return { y: -120, opacity: 1 };
        case 'letter-folding':
          return { y: -22, scale: 0.88, scaleY: 0.78, opacity: 1 };
        case 'letter-sliding':
          return { y: 50, scale: 0.78, scaleY: 0.74, opacity: 0.85 };
        default:
          return { y: 52, scale: 0.78, scaleY: 0.8, opacity: 0 };
      }
    };

    return (
      <div
        data-testid="envelope-stage-root"
        data-envelope-stage={stage}
        data-flap-open={isFlapOpen ? 'true' : 'false'}
        className="relative w-full max-w-[460px] mx-auto flex flex-col items-center"
      >
        {/* Reserve room for the open flap above the envelope without covering the greeting. */}
        <div
          className="relative w-full max-w-[400px] pt-28 sm:pt-36 pb-2"
          style={{ perspective: 1200 }}
        >
          {/* Main Envelope Body Container */}
          <div
            data-testid="envelope-body"
            data-closure-y-percent={ENVELOPE_CLOSURE_Y_PERCENT}
            className="relative mx-auto w-full aspect-[400/260]"
          >
            <CelebrationBurst burstKey={burstKey} />

            {/* 1. Deep Interior Velvet Burgundy Envelope Back Wall */}
            <div
              aria-hidden="true"
              className="absolute inset-0 z-[2] rounded-[10px] border border-[#C9A86A]/45 shadow-[0_20px_42px_rgba(38,10,14,0.38)]"
              style={{
                background: 'linear-gradient(180deg, #3D0A10 0%, #58141B 100%)',
              }}
            >
              {/* Subtle antique-gold inner pocket trim */}
              <div className="pointer-events-none absolute inset-[6px] rounded-[7px] border border-[#C9A86A]/20" />
            </div>

            {/* 2. Physical letter stays centered on the envelope axis through the final handoff. */}
            <AnimatePresence>
              {showPocketLetter && (
                <motion.div
                  aria-hidden="true"
                  data-testid="envelope-pocket-letter"
                  initial={{ y: 48, opacity: 0 }}
                  animate={getPocketLetterAnimate()}
                  exit={{ y: 52, opacity: 0 }}
                  transition={{
                    duration: pocketLetterDuration,
                    ease: EASE_OUT,
                  }}
                  style={{
                    zIndex:
                      stage === 'letter-rising' ||
                      stage === 'letter-settling' ||
                      (hideOpenedCard && stage === 'opened') ||
                      stage === 'letter-folding'
                        ? 24
                        : 12,
                    willChange: 'transform, opacity',
                  }}
                  className="pointer-events-none absolute inset-x-[8%] top-2 h-[82%] rounded-[8px] border border-[#C9A86A]/85 bg-[#FFFDF7] px-4 py-4 sm:px-5 sm:py-5 text-center shadow-[0_12px_28px_rgba(45,25,18,0.24)]"
                >
                  <div className="pointer-events-none absolute inset-[5px] rounded-[5px] border border-[#C9A86A]/40" />
                  {/* Subtle fold crease visible during folding & sliding */}
                  {(stage === 'letter-folding' || stage === 'letter-sliding') && (
                    <div className="pointer-events-none absolute left-2 right-2 top-1/2 h-px bg-gradient-to-r from-transparent via-[#C9A86A]/65 to-transparent shadow-sm" />
                  )}
                  <p className="font-script text-xl sm:text-2xl text-[#76242B]">
                    {displayRecipient},
                  </p>
                  {letterTitle && (
                    <p className="mt-1 font-headline italic text-sm font-semibold text-[#3C3325] line-clamp-1">
                      {letterTitle}
                    </p>
                  )}
                  <div className="mt-3 space-y-2 opacity-60">
                    <div className="h-1.5 w-4/5 mx-auto rounded-full bg-[#C9A86A]/35" />
                    <div className="h-1.5 w-3/4 mx-auto rounded-full bg-[#C9A86A]/30" />
                    <div className="h-1.5 w-2/3 mx-auto rounded-full bg-[#C9A86A]/25" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 3. Front Envelope Folded Pocket (Left, Right, Bottom Flaps meeting at 200, 132 => 50%, 50.8%) */}
            <div className="pointer-events-none absolute inset-0 z-[20]">
              <svg
                viewBox="0 0 400 260"
                className="w-full h-full overflow-visible"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id={`${uid}-left`} x1="0" y1="0" x2="1" y2="0.8">
                    <stop offset="0%" stopColor="#762129" />
                    <stop offset="100%" stopColor="#58141B" />
                  </linearGradient>
                  <linearGradient id={`${uid}-right`} x1="1" y1="0" x2="0" y2="0.8">
                    <stop offset="0%" stopColor="#6B1C24" />
                    <stop offset="100%" stopColor="#4D1117" />
                  </linearGradient>
                  <linearGradient id={`${uid}-bottom`} x1="0.5" y1="0" x2="0.5" y2="1">
                    <stop offset="0%" stopColor="#822831" />
                    <stop offset="65%" stopColor="#651921" />
                    <stop offset="100%" stopColor="#4C1017" />
                  </linearGradient>
                  <filter id={`${uid}-shadow`} x="-10%" y="-15%" width="120%" height="135%">
                    <feDropShadow
                      dx="0"
                      dy="-3"
                      stdDeviation="4"
                      floodColor="#1E0407"
                      floodOpacity="0.45"
                    />
                  </filter>
                </defs>

                {/* Left Triangular Side Flap */}
                <polygon
                  points={`0,4 200,${ENVELOPE_CLOSURE_Y} 0,256`}
                  fill={`url(#${uid}-left)`}
                  stroke="#C9A86A"
                  strokeOpacity="0.38"
                  strokeWidth="1"
                />
                {/* Right Triangular Side Flap */}
                <polygon
                  points={`400,4 200,${ENVELOPE_CLOSURE_Y} 400,256`}
                  fill={`url(#${uid}-right)`}
                  stroke="#C9A86A"
                  strokeOpacity="0.38"
                  strokeWidth="1"
                />
                {/* Front Bottom Overlapping Flap */}
                <path
                  d={`M 0 256 L 184 144 Q 200 ${ENVELOPE_CLOSURE_Y} 216 144 L 400 256 Z`}
                  fill={`url(#${uid}-bottom)`}
                  filter={`url(#${uid}-shadow)`}
                  stroke="#C9A86A"
                  strokeOpacity="0.48"
                  strokeWidth="1.15"
                />

                {/* Antique Gold Corner Filigree & Optional Botanical Sprigs */}
                {isApology ? (
                  <g
                    stroke="#C9A86A"
                    strokeOpacity="0.72"
                    fill="#9BB58F"
                    fillOpacity="0.4"
                    strokeWidth="1"
                  >
                    <path d="M16 244 C28 224 42 212 56 202" fill="none" />
                    <ellipse cx="29" cy="224" rx="6" ry="2.6" transform="rotate(-36 29 224)" />
                    <ellipse cx="42" cy="214" rx="5.5" ry="2.4" transform="rotate(-24 42 214)" />
                    <path d="M384 244 C372 224 358 212 344 202" fill="none" />
                    <ellipse cx="371" cy="224" rx="6" ry="2.6" transform="rotate(36 371 224)" />
                    <ellipse cx="358" cy="214" rx="5.5" ry="2.4" transform="rotate(24 358 214)" />
                  </g>
                ) : (
                  <g stroke="#C9A86A" strokeOpacity="0.68" fill="none" strokeWidth="1.1">
                    <path d="M16,244 L16,216 M16,244 L44,244 M22,238 C22,226 28,220 40,220" />
                    <path d="M384,244 L384,216 M384,244 L356,244 M378,238 C378,226 372,220 360,220" />
                  </g>
                )}
              </svg>

              {/* Delicate Gold Recipient Dedication Printed on Lower Envelope Flap */}
              <div className="pointer-events-none absolute inset-x-0 bottom-3.5 sm:bottom-5 text-center px-6 sm:px-8">
                <p className="font-label text-[9px] font-bold uppercase tracking-[0.24em] text-[#E7C98A]/85">
                  Especially For
                </p>
                <p className="font-script text-lg sm:text-2xl text-[#FFF6D0] truncate">
                  {displayRecipient}
                </p>
              </div>
            </div>

            {/* 4. The top flap's tip and hinge use the same body-relative closure coordinates. */}
            <motion.div
              aria-hidden="true"
              data-testid="envelope-upper-flap"
              initial={false}
              animate={{
                rotateX: isFlapOpen ? -158 : 0,
              }}
              transition={{
                duration: prefersReducedMotion ? 0.02 : 1.4,
                ease: EASE_OUT,
              }}
              className="pointer-events-none absolute left-0 right-0 top-0"
              style={{
                height: `${ENVELOPE_CLOSURE_Y_PERCENT}%`,
                transformOrigin: '50% 0%',
                transformStyle: 'preserve-3d',
                zIndex: isFlapBehindPocket ? 4 : 26,
                willChange: 'transform',
              }}
            >
              <svg
                viewBox={`0 0 400 ${ENVELOPE_CLOSURE_Y}`}
                className="w-full h-full overflow-visible"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id={`${uid}-top-flap`} x1="0.5" y1="0" x2="0.5" y2="1">
                    <stop offset="0%" stopColor="#6E1E26" />
                    <stop offset="70%" stopColor="#5B141B" />
                    <stop offset="100%" stopColor="#4A0F15" />
                  </linearGradient>
                  <filter id={`${uid}-top-shadow`} x="-10%" y="-10%" width="120%" height="135%">
                    <feDropShadow
                      dx="0"
                      dy="4"
                      stdDeviation="4.5"
                      floodColor="#1B0407"
                      floodOpacity="0.48"
                    />
                  </filter>
                </defs>
                <path
                  d={`M 6 0 L 394 0 Q 400 0 398 6 L 214 122 Q 200 ${ENVELOPE_CLOSURE_Y} 186 122 L 2 6 Q 0 0 6 0 Z`}
                  fill={`url(#${uid}-top-flap)`}
                  filter={isFlapOpen ? undefined : `url(#${uid}-top-shadow)`}
                  stroke="#C9A86A"
                  strokeOpacity="0.55"
                  strokeWidth="1.2"
                />
                {/* Inner decorative antique-gold flap border */}
                <path
                  d={`M 20 6 L 188 116 Q 200 124 212 116 L 380 6`}
                  fill="none"
                  stroke="#E7C98A"
                  strokeOpacity="0.34"
                  strokeWidth="0.9"
                />
              </svg>
            </motion.div>

            {/* 5. The seal's center is pinned to the shared closure point. */}
            <div
              data-testid="envelope-wax-seal-anchor"
              className="pointer-events-none absolute inset-x-0 z-[30] flex -translate-y-1/2 justify-center"
              style={{ top: `${ENVELOPE_CLOSURE_Y_PERCENT}%` }}
            >
              <div className="pointer-events-auto relative flex items-center justify-center">
                <AnimatePresence>
                  {showSeal && (
                    <motion.div
                      data-testid="envelope-wax-seal"
                      initial={
                        stage === 'stamping-seal' && !prefersReducedMotion
                          ? { scale: 1.5, opacity: 0, y: -12 }
                          : false
                      }
                      animate={
                        stage === 'breaking-seal'
                          ? prefersReducedMotion
                            ? { opacity: 0 }
                            : { scale: [1, 1.04, 0.98, 1.08, 0.86, 0], opacity: [1, 1, 1, 1, 0.8, 0] }
                          : stage === 'stamping-seal'
                            ? prefersReducedMotion
                              ? { scale: 1, opacity: 1 }
                              : { scale: [1.5, 0.9, 1.04, 1], opacity: 1, y: 0 }
                            : { scale: 1, opacity: 1, y: 0 }
                      }
                      exit={{ opacity: 0, scale: 0.7 }}
                      transition={{
                        duration: prefersReducedMotion ? 0.02 : stage === 'breaking-seal' ? 1.1 : 0.35,
                        ease: EASE_OUT,
                      }}
                      className="relative flex items-center justify-center"
                    >
                      {/* A few small burgundy and gold fragments break from the seal's center. */}
                      {!prefersReducedMotion &&
                        stage === 'breaking-seal' &&
                        SEAL_ACCENT_MOTES.map((mote) => (
                          <motion.span
                            key={mote.id}
                            aria-hidden="true"
                            initial={{ x: 0, y: 0, scale: 0.4, opacity: 0 }}
                            animate={{
                              x: mote.x,
                              y: mote.y,
                              scale: [0.4, 1, 0.35],
                              opacity: [0, 1, 0],
                            }}
                            transition={{
                              duration: 0.82,
                              delay: mote.id * 0.035,
                              ease: EASE_OUT,
                            }}
                            className="pointer-events-none absolute left-1/2 top-1/2 rounded-full"
                            style={{
                              width: `${mote.size}px`,
                              height: `${mote.size}px`,
                              backgroundColor: mote.color,
                              boxShadow: '0 0 6px rgba(217, 173, 92, 0.55)',
                            }}
                          />
                        ))}

                      {/* Subtle antique gold halo ring & delicate fracture sparkle on break */}
                      {!prefersReducedMotion &&
                        (stage === 'breaking-seal' || stage === 'stamping-seal') && (
                          <motion.span
                            aria-hidden="true"
                            initial={{ scale: 0.8, opacity: 0.9 }}
                            animate={{ scale: 1.6, opacity: 0 }}
                            transition={{ duration: 0.95, ease: EASE_OUT }}
                            className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#E5C281]"
                          />
                        )}

                      <button
                        type="button"
                        onClick={handleOpen}
                        disabled={!isSealedInteractive}
                        aria-label={`Open envelope addressed to ${displayRecipient}`}
                        className={`group relative h-[60px] w-[60px] sm:h-[76px] sm:w-[76px] rounded-full flex items-center justify-center overflow-hidden wax-seal-feather-shadow transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E7C98A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#5B141B] ${
                          isSealedInteractive
                            ? 'cursor-pointer hover:scale-105 active:scale-95'
                            : 'cursor-default'
                        } ${prefersReducedMotion ? '' : 'wax-seal-idle'}`}
                      >
                        <WaxSeal
                          variant="burgundy-feather"
                          className="w-full h-full"
                          aria-hidden="true"
                        />
                        {!prefersReducedMotion && (
                          <span
                            key={`sweep-${sealShimmerKey}`}
                            aria-hidden="true"
                            className="wax-seal-shimmer-sweep pointer-events-none absolute inset-0 rounded-full"
                          />
                        )}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* 6. Inline Readable Card (Rendered Only When hideOpenedCard Is False — EnvelopeModal Previews) */}
            <AnimatePresence>
              {!hideOpenedCard && stage === 'opened' && (
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 12, scale: 0.96 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 10, scale: 0.94 }
                  }
                  transition={{ duration: prefersReducedMotion ? 0.02 : 0.45, ease: EASE_OUT }}
                  className="absolute inset-x-0 -top-4 sm:-top-6 bottom-0 min-h-[212px] sm:min-h-[250px] z-[35] rounded-[12px] border border-[#C9A86A]/85 bg-[#FFFDF7] p-4 sm:p-7 shadow-[0_20px_48px_rgba(40,18,20,0.28)] flex flex-col justify-between overflow-hidden"
                >
                  {/* Double gold stationery frame */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[6px] rounded-[8px] border border-[#C9A86A]/40"
                  />

                  <div className="relative z-10 text-center overflow-y-auto overscroll-contain max-h-[205px] sm:max-h-[235px] px-2 flex flex-col items-center break-words">
                    <span className="font-label text-[9px] font-bold uppercase tracking-[0.24em] text-[#8F7648]">
                      Personal Keepsake
                    </span>
                    <p className="mt-1 font-script text-xl sm:text-3xl text-[#76242B]">
                      {displayRecipient},
                    </p>
                    {letterTitle && (
                      <h4 className="mt-1 font-headline italic text-base sm:text-xl font-semibold text-[#3C3325]">
                        {letterTitle}
                      </h4>
                    )}
                    <div className="my-2 h-px w-20 bg-[#C9A86A]/50 shrink-0" />
                    <p
                      className={`font-lora text-[#3C3325] text-[13px] sm:text-[14.5px] leading-relaxed whitespace-pre-wrap break-words ${
                        isApology ? 'italic' : ''
                      }`}
                    >
                      {displayMessage}
                    </p>
                    <p className="pt-3 font-script text-lg sm:text-xl text-[#76242B]">
                      {closingSignature?.trim() ? `— ${closingSignature.trim()}` : '— With love'}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Ambient Desk Shadow anchored directly beneath envelope */}
          <div
            aria-hidden="true"
            className="pointer-events-none mx-auto mt-2 h-3 w-[82%] rounded-full bg-[#2A1014]/25 blur-md transition-opacity duration-300"
            style={{ opacity: stage === 'opened' ? 0.3 : 0.65 }}
          />
        </div>

        {/* Status Caption & Action Controls Below Envelope */}
        <div className="relative z-20 mt-4 flex flex-col items-center gap-3">
          {stage === 'closed' && (
            <p className="font-lora text-xs sm:text-[13px] italic text-[#6E5C3E] text-center">
              {hasJustSealed
                ? 'Sealed with love — click the wax seal anytime to reopen.'
                : 'Tap the burgundy wax seal to unseal and read this keepsake.'}
            </p>
          )}

          {((!hideOpenedCard && stage === 'opened') || hasJustSealed) && (
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {!hideOpenedCard && stage === 'opened' && (
                <button
                  type="button"
                  onClick={handleSealLetter}
                  disabled={isBusy}
                  className="inline-flex items-center gap-2 rounded-full bg-[#76242B] border border-[#C9A86A]/75 px-5 py-2 font-label text-xs font-bold tracking-wide text-[#FFF6D0] shadow-[0_6px_16px_rgba(118,36,43,0.3)] transition-all hover:bg-[#5F1920] hover:-translate-y-0.5 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
                >
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Seal the Letter</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleReplay}
                disabled={isBusy}
                aria-label="Replay envelope animation"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A86A]/70 bg-[#FFFDF5] px-4 py-2 font-label text-xs font-bold text-[#3C3325] shadow-sm transition-colors hover:bg-[#F5E9D5] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#76242B]" aria-hidden="true" />
                <span>Replay Envelope</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }
);

Envelope.displayName = 'Envelope';
export default Envelope;
