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
  onLetterReveal?: () => void;
  onClose?: () => void;
  onStageChange?: (stage: EnvelopeVisualStage, hasJustSealed: boolean) => void;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const SEAL_ACCENT_MOTES = [
  { id: 1, top: '-14%', left: '12%', size: 4 },
  { id: 2, top: '10%', left: '104%', size: 3.5 },
  { id: 3, top: '92%', left: '94%', size: 4 },
  { id: 4, top: '90%', left: '6%', size: 3.5 },
] as const;

const Envelope = React.memo(
  ({
    recipientName,
    letterTitle,
    message,
    closingSignature,
    templateId = 'birthday',
    onLetterReveal,
    onClose,
    onStageChange,
  }: EnvelopeProps) => {
    const prefersReducedMotion = useReducedMotion();
    const uid = React.useId().replace(/:/g, '-');

    const [stage, setStage] = React.useState<EnvelopeVisualStage>('closed');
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
      setStage('breaking-seal');

      scheduleStep(() => {
        setStage('flap-opening');
        scheduleStep(() => {
          setStage('letter-rising');
          scheduleStep(() => {
            setStage('opened');
            onLetterReveal?.();
          }, t(440));
        }, t(310));
      }, t(210));
    }, [clearTimers, onLetterReveal, scheduleStep, t]);

    const handleOpen = React.useCallback(() => {
      if (isBusy || stage !== 'closed') return;
      runOpenSequence();
    }, [isBusy, runOpenSequence, stage]);

    const handleSealLetter = React.useCallback(() => {
      if (isBusy || stage !== 'opened') return;
      clearTimers();
      setHasJustSealed(false);
      setStage('letter-folding');

      scheduleStep(() => {
        setStage('letter-sliding');
        scheduleStep(() => {
          setStage('flap-closing');
          scheduleStep(() => {
            setStage('stamping-seal');
            setSealShimmerKey((k) => k + 1);
            scheduleStep(() => {
              setStage('closed');
              setHasJustSealed(true);
              setBurstKey((k) => k + 1);
              onClose?.();
            }, t(300));
          }, t(320));
        }, t(340));
      }, t(260));
    }, [clearTimers, isBusy, onClose, scheduleStep, stage, t]);

    const handleReplay = React.useCallback(() => {
      if (isBusy) return;
      clearTimers();
      setHasJustSealed(false);
      setStage('closed');
      scheduleStep(() => {
        runOpenSequence();
      }, t(180));
    }, [clearTimers, isBusy, runOpenSequence, scheduleStep, t]);

    // Derived 3D geometry & visibility flags
    const isFlapOpen =
      stage === 'flap-opening' ||
      stage === 'letter-rising' ||
      stage === 'opened' ||
      stage === 'letter-folding' ||
      stage === 'letter-sliding';

    const isFlapBehindPocket =
      stage === 'letter-rising' ||
      stage === 'opened' ||
      stage === 'letter-folding' ||
      stage === 'letter-sliding';

    const showPocketLetter =
      stage === 'flap-opening' ||
      stage === 'letter-rising' ||
      stage === 'letter-folding' ||
      stage === 'letter-sliding';

    const showSeal =
      stage === 'closed' || stage === 'breaking-seal' || stage === 'stamping-seal';

    // Target transforms for the pocket-emerging letter sheet
    const getPocketLetterAnimate = () => {
      switch (stage) {
        case 'flap-opening':
          return { y: 44, scale: 0.82, scaleY: 0.86, opacity: 0.9 };
        case 'letter-rising':
          return { y: -42, scale: 0.98, scaleY: 1, opacity: 1 };
        case 'letter-folding':
          return { y: -24, scale: 0.88, scaleY: 0.78, opacity: 1 };
        case 'letter-sliding':
          return { y: 52, scale: 0.78, scaleY: 0.74, opacity: 0.85 };
        default:
          return { y: 52, scale: 0.78, scaleY: 0.8, opacity: 0 };
      }
    };

    return (
      <div className="relative w-full max-w-[460px] mx-auto flex flex-col items-center">
        {/* Celebration Burst centered cleanly over the envelope flap intersection */}
        <CelebrationBurst burstKey={burstKey} />

        {/* 3D Envelope Stage */}
        <div
          className="relative w-full max-w-[400px] pt-8 sm:pt-14 pb-2"
          style={{ perspective: 1200 }}
        >
          {/* Main Envelope Body Container */}
          <div className="relative mx-auto w-full aspect-[400/260] min-h-[202px] sm:min-h-[260px]">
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

            {/* 2. Physical Sliding/Folding Letter Sheet inside Pocket */}
            <AnimatePresence>
              {showPocketLetter && (
                <motion.div
                  aria-hidden="true"
                  initial={{ y: 48, scale: 0.8, scaleY: 0.82, opacity: 0 }}
                  animate={getPocketLetterAnimate()}
                  exit={{ y: 52, scale: 0.78, opacity: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.02 : 0.34,
                    ease: EASE_OUT,
                  }}
                  style={{
                    zIndex: stage === 'letter-rising' || stage === 'letter-folding' ? 24 : 12,
                    transformOrigin: 'bottom center',
                  }}
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-2 w-[84%] h-[82%] rounded-[8px] border border-[#C9A86A]/85 bg-[#FFFDF7] px-4 py-4 sm:px-5 sm:py-5 text-center shadow-[0_8px_24px_rgba(45,25,18,0.22)]"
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

            {/* 3. Front Envelope Folded Pocket (Left, Right, Bottom Flaps + Gold Filigree) */}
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
                  points="0,4 200,136 0,256"
                  fill={`url(#${uid}-left)`}
                  stroke="#C9A86A"
                  strokeOpacity="0.38"
                  strokeWidth="1"
                />
                {/* Right Triangular Side Flap */}
                <polygon
                  points="400,4 200,136 400,256"
                  fill={`url(#${uid}-right)`}
                  stroke="#C9A86A"
                  strokeOpacity="0.38"
                  strokeWidth="1"
                />
                {/* Front Bottom Overlapping Flap */}
                <polygon
                  points="0,256 200,104 400,256"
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

            {/* 4. 3D Hinged Top Burgundy Envelope Flap */}
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{
                rotateX: isFlapOpen ? -172 : 0,
              }}
              transition={{
                duration: prefersReducedMotion ? 0.02 : 0.34,
                ease: EASE_OUT,
              }}
              style={{
                transformOrigin: 'top center',
                transformStyle: 'preserve-3d',
                zIndex: isFlapBehindPocket ? 4 : 26,
              }}
              className="pointer-events-none absolute left-0 right-0 top-0 h-[59.2%]"
            >
              <svg
                viewBox="0 0 400 148"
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
                <polygon
                  points="0,0 400,0 200,136"
                  fill={`url(#${uid}-top-flap)`}
                  filter={isFlapOpen ? undefined : `url(#${uid}-top-shadow)`}
                  stroke="#C9A86A"
                  strokeOpacity="0.55"
                  strokeWidth="1.2"
                />
                {/* Inner decorative antique-gold flap border */}
                <polyline
                  points="20,6 200,122 380,6"
                  fill="none"
                  stroke="#E7C98A"
                  strokeOpacity="0.32"
                  strokeWidth="0.9"
                />
              </svg>
            </motion.div>

            {/* 5. Detailed Embossed Burgundy Feather Wax Seal at Flap Intersection */}
            <AnimatePresence>
              {showSeal && (
                <motion.div
                  initial={
                    stage === 'stamping-seal' && !prefersReducedMotion
                      ? { scale: 1.55, opacity: 0, y: -14 }
                      : false
                  }
                  animate={
                    stage === 'breaking-seal'
                      ? prefersReducedMotion
                        ? { opacity: 0 }
                        : { scale: [1, 0.9, 1.15], opacity: [1, 1, 0] }
                      : stage === 'stamping-seal'
                        ? prefersReducedMotion
                          ? { scale: 1, opacity: 1 }
                          : { scale: [1.55, 0.88, 1.03, 1], opacity: 1, y: 0 }
                        : { scale: 1, opacity: 1, y: 0 }
                  }
                  exit={{ opacity: 0, scale: 1.1 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.02 : 0.28,
                    ease: EASE_OUT,
                  }}
                  className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 z-[30] flex items-center justify-center"
                >
                  {/* Tiny antique gold motes around the seal */}
                  {!prefersReducedMotion &&
                    SEAL_ACCENT_MOTES.map((mote) => (
                      <span
                        key={mote.id}
                        aria-hidden="true"
                        className="pointer-events-none absolute rounded-full bg-[#F3DFB4]/85"
                        style={{
                          top: mote.top,
                          left: mote.left,
                          width: `${mote.size}px`,
                          height: `${mote.size}px`,
                          boxShadow: '0 0 6px rgba(217, 173, 92, 0.75)',
                        }}
                      />
                    ))}

                  {/* Expanding gold impact ring on break or stamp */}
                  {!prefersReducedMotion &&
                    (stage === 'breaking-seal' || stage === 'stamping-seal') && (
                      <motion.span
                        aria-hidden="true"
                        initial={{ scale: 0.75, opacity: 0.85 }}
                        animate={{ scale: 1.75, opacity: 0 }}
                        transition={{ duration: 0.42, ease: 'easeOut' }}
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

            {/* 6. Full Readable Letter Sheet when Opened */}
            <AnimatePresence>
              {stage === 'opened' && (
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 14, scale: 0.96 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 10, scale: 0.94 }
                  }
                  transition={{ duration: prefersReducedMotion ? 0.02 : 0.28, ease: EASE_OUT }}
                  className="absolute inset-x-0 -top-5 sm:-top-8 bottom-0 min-h-[212px] sm:min-h-[250px] z-[35] rounded-[12px] border border-[#C9A86A]/85 bg-[#FFFDF7] p-4 sm:p-7 shadow-[0_20px_48px_rgba(40,18,20,0.28)] flex flex-col justify-between overflow-hidden"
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

          {(stage === 'opened' || hasJustSealed) && (
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {stage === 'opened' && (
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
