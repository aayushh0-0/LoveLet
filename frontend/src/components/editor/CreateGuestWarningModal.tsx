import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, Sparkles, X } from 'lucide-react';
import * as React from 'react';
import { useReducedMotion } from '../../hooks/useMedia';
import WaxSeal from '../ui/WaxSeal';

interface CreateGuestWarningModalProps {
  isOpen: boolean;
  instantExit?: boolean;
  onSignIn: () => void;
  onContinueLocally: () => void;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const VINTAGE_FLURRY_PETALS = [
  { id: 1, kind: 'leaf' as const, color: '#9C4234', x: -124, y: -58, r: -48, delay: 0.24 },
  { id: 2, kind: 'petal' as const, color: '#E8A5B8', x: -86, y: -88, r: -28, delay: 0.27 },
  { id: 3, kind: 'spark' as const, color: '#D9AD5C', x: -34, y: -96, r: 20, delay: 0.26 },
  { id: 4, kind: 'spark' as const, color: '#E8C476', x: 38, y: -94, r: -18, delay: 0.29 },
  { id: 5, kind: 'petal' as const, color: '#F2B8C9', x: 88, y: -84, r: 34, delay: 0.25 },
  { id: 6, kind: 'leaf' as const, color: '#7D8E66', x: 126, y: -52, r: 52, delay: 0.3 },
  { id: 7, kind: 'leaf' as const, color: '#8B2528', x: -108, y: 12, r: -65, delay: 0.31 },
  { id: 8, kind: 'spark' as const, color: '#C9A86A', x: 110, y: 16, r: 44, delay: 0.28 },
  { id: 9, kind: 'petal' as const, color: '#E5B2BE', x: -58, y: -62, r: -14, delay: 0.32 },
  { id: 10, kind: 'leaf' as const, color: '#B47944', x: 64, y: -60, r: 28, delay: 0.33 },
] as const;

/**
 * Vintage folded-note warning dialog shown whenever an unauthenticated
 * visitor navigates to /create. Closing only dismisses the current dialog
 * without suppressing future Create navigation warnings.
 */
const CreateGuestWarningModal: React.FC<CreateGuestWarningModalProps> = ({
  isOpen,
  instantExit = false,
  onSignIn,
  onContinueLocally,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const signInBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    if (!isOpen) {
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
      return undefined;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const focusTimer = window.setTimeout(() => {
      signInBtnRef.current?.focus();
    }, 60);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onContinueLocally();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onContinueLocally]);

  const itemMotion = (delay: number, y = 10) =>
    prefersReducedMotion
      ? { initial: false as const, animate: { opacity: 1, y: 0 }, transition: { duration: 0.01 } }
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.4, delay, ease: EASE_OUT },
        };

  if (!isOpen && instantExit) {
    return null;
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="guest-warning-title"
          aria-describedby="guest-warning-description"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.24 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              onContinueLocally();
            }
          }}
          className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-[#241315]/50 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto overflow-x-hidden"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.36, ease: EASE_OUT }}
            style={{ perspective: 1100 }}
            className="relative my-auto w-full max-w-[520px] pt-8 sm:pt-10"
          >
            {/* Subtle Brief Botanical Leaf, Petal & Gold Sparkle Flurry on Note Unfold */}
            {!prefersReducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-12 z-30 h-0 w-0"
              >
                {VINTAGE_FLURRY_PETALS.map((p) => (
                  <motion.span
                    key={p.id}
                    initial={{ x: 0, y: 8, scale: 0.4, rotate: 0, opacity: 0 }}
                    animate={{
                      x: p.x,
                      y: p.y,
                      scale: [0.4, 1.05, 0.85],
                      rotate: p.r,
                      opacity: [0, 0.9, 0],
                    }}
                    transition={{ duration: 1.35, delay: p.delay, ease: EASE_OUT }}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                  >
                    {p.kind === 'spark' ? (
                      <svg width="11" height="11" viewBox="0 0 20 20" fill="none">
                        <path
                          d="M10 1L12 8L19 10L12 12L10 19L8 12L1 10L8 8Z"
                          fill={p.color}
                        />
                      </svg>
                    ) : p.kind === 'petal' ? (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M12 2.5C15.8 5.2 18.5 10.2 17.4 15.2C16.5 19.2 13.8 21.5 12 21.5C10.2 21.5 7.5 19.2 6.6 15.2C5.5 10.2 8.2 5.2 12 2.5Z"
                          fill={p.color}
                        />
                      </svg>
                    ) : (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M19 4C11 5 6 10 4 19C13 17 18 12 19 4Z"
                          fill={p.color}
                        />
                      </svg>
                    )}
                  </motion.span>
                ))}
              </div>
            )}

            {/* Unfolding Burgundy Envelope Top Flap */}
            <motion.div
              aria-hidden="true"
              initial={prefersReducedMotion ? false : { rotateX: 0 }}
              animate={{ rotateX: -168 }}
              transition={{
                duration: prefersReducedMotion ? 0.01 : 0.45,
                delay: prefersReducedMotion ? 0 : 0.08,
                ease: EASE_OUT,
              }}
              style={{ transformOrigin: 'bottom center', transformStyle: 'preserve-3d' }}
              className="pointer-events-none mx-auto -mb-6 h-12 w-[88%] z-0"
            >
              <svg viewBox="0 0 440 60" className="w-full h-full" preserveAspectRatio="none">
                <polygon
                  points="10,60 220,4 430,60"
                  fill="#6E1D25"
                  stroke="#C9A86A"
                  strokeOpacity="0.65"
                  strokeWidth="1.2"
                />
              </svg>
            </motion.div>

            {/* Parchment Note Sheet */}
            <div className="collection-sheet relative z-10 rounded-[20px] border border-[#C9A86A]/80 p-2.5 sm:p-3.5 shadow-[0_28px_72px_rgba(34,10,14,0.44)]">
              <div className="relative rounded-[14px] border border-[#C9A86A]/55 bg-[#FBF2E1]/95 px-5 py-7 sm:px-8 sm:py-8 text-center">
                {/* Inner Fine Antique-Gold Hairline Border */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[6px] rounded-[10px] border border-[#C9A86A]/35"
                />

                {/* Botanical Corner Decorations */}
                <svg
                  width="56"
                  height="56"
                  viewBox="0 0 64 64"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute left-2.5 top-2.5 text-[#7A8C62]/70"
                >
                  <path d="M8 38C10 20 20 10 38 8" stroke="#C9A86A" strokeWidth="1.2" strokeLinecap="round" />
                  <ellipse cx="17" cy="21" rx="5.5" ry="2.5" transform="rotate(-42 17 21)" fill="currentColor" />
                  <ellipse cx="26" cy="14" rx="5" ry="2.2" transform="rotate(-22 26 14)" fill="currentColor" />
                  <circle cx="11" cy="11" r="2.2" fill="#C9A86A" />
                </svg>
                <svg
                  width="56"
                  height="56"
                  viewBox="0 0 64 64"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-2.5 right-2.5 rotate-180 text-[#7A8C62]/70"
                >
                  <path d="M8 38C10 20 20 10 38 8" stroke="#C9A86A" strokeWidth="1.2" strokeLinecap="round" />
                  <ellipse cx="17" cy="21" rx="5.5" ry="2.5" transform="rotate(-42 17 21)" fill="currentColor" />
                  <ellipse cx="26" cy="14" rx="5" ry="2.2" transform="rotate(-22 26 14)" fill="currentColor" />
                  <circle cx="11" cy="11" r="2.2" fill="#C9A86A" />
                </svg>

                {/* Dismiss Close Button */}
                <button
                  type="button"
                  onClick={onContinueLocally}
                  aria-label="Close note and continue without signing in"
                  className="absolute right-3.5 top-3.5 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#C9A86A]/60 bg-[#FFFDF8] text-[#493126] hover:bg-[#F5E9D5] hover:text-[#76242B] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B]/45"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>

                {/* Embossed Burgundy Wax Seal Emblem */}
                <motion.div
                  initial={prefersReducedMotion ? false : { scale: 1.25, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: prefersReducedMotion ? 0.01 : 0.36, delay: 0.16, ease: EASE_OUT }}
                  className="relative z-10 mx-auto -mt-12 mb-3 h-14 w-14 flex items-center justify-center rounded-full wax-seal-feather-shadow"
                >
                  <WaxSeal variant="burgundy-feather" size={56} aria-hidden="true" />
                </motion.div>

                {/* Heading & Staggered Note Content */}
                <motion.h2
                  id="guest-warning-title"
                  {...itemMotion(0.24, 10)}
                  className="relative z-10 font-headline italic text-[28px] sm:text-[32px] font-semibold text-[#76242B] leading-tight text-balance"
                >
                  A Little Note Before You Begin
                </motion.h2>

                <motion.div
                  id="guest-warning-description"
                  {...itemMotion(0.34, 10)}
                  className="relative z-10 mx-auto mt-3.5 max-w-md space-y-2.5 font-lora text-[14px] sm:text-[15px] leading-relaxed text-[#3C3325]"
                >
                  <p className="font-semibold text-[#76242B]">
                    Your letters deserve to be kept safe.
                  </p>
                  <p>
                    Sign in to preserve your drafts in your personal Keepsake Box and access them
                    whenever you return.
                  </p>
                  <p className="text-[13.5px] text-[#5E4A36]">
                    You can continue without signing in, but your work may only remain saved in
                    this browser and could be lost if your browser data is cleared.
                  </p>
                </motion.div>

                {/* Buttons Reveal Last */}
                <motion.div
                  {...itemMotion(0.46, 10)}
                  className="relative z-10 mt-6 flex flex-col gap-2.5 items-center"
                >
                  <button
                    ref={signInBtnRef}
                    type="button"
                    onClick={onSignIn}
                    className="btn-google-forest w-full max-w-[330px] min-h-[46px] rounded-full px-5 py-2.5 inline-flex items-center justify-center gap-2 font-label text-[13.5px] sm:text-[14px] font-bold tracking-wide cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF2E1]"
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#F3DFB4]" aria-hidden="true" />
                    <span>Sign In &amp; Keep My Letters Safe</span>
                  </button>

                  <button
                    type="button"
                    onClick={onContinueLocally}
                    className="w-full max-w-[330px] min-h-[42px] rounded-full border border-[#C9A86A]/75 bg-[#F5E9D5]/85 px-5 py-2 font-label text-[13px] font-semibold text-[#493126] transition-colors hover:bg-[#EFE0C2] hover:border-[#76242B]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B]/40"
                  >
                    Continue Without Signing In
                  </button>
                </motion.div>

                {/* Decorative Footer */}
                <motion.p
                  {...itemMotion(0.52, 6)}
                  className="relative z-10 mt-5 pt-3.5 border-t border-[#C9A86A]/35 inline-flex items-center justify-center gap-1.5 font-lora text-xs italic text-[#7B6947]"
                >
                  <Sparkles className="h-3 w-3 text-[#C9A86A]" aria-hidden="true" />
                  <span>Every letter deserves a safe place to stay.</span>
                </motion.p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CreateGuestWarningModal;
