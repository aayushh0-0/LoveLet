import { motion, AnimatePresence } from 'framer-motion';
import * as React from 'react';
import WaxSeal from './ui/WaxSeal';
import { useReducedMotion } from '../hooks/useMedia';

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
}

interface FlapRotation {
  back: number;
  front: number;
}

const getFlapRotations = (isOpen: boolean): FlapRotation =>
  isOpen ? { back: -135, front: -135 } : { back: 0, front: 0 };

const Envelope = React.memo(
  ({
    recipientName,
    letterTitle,
    message,
    closingSignature,
    templateId = 'birthday',
    envelopeColor = '#FFF9E8',
    waxSealColor = '#FF3EA5',
    onLetterReveal,
    onClose,
  }: EnvelopeProps) => {
    const prefersReducedMotion = useReducedMotion();
    const [isOpen, setIsOpen] = React.useState(false);
    const [letterRevealed, setLetterRevealed] = React.useState(false);
    const [isAnimating, setIsAnimating] = React.useState(false);
    const timersRef = React.useRef<Array<ReturnType<typeof setTimeout>>>([]);

    const clearTimers = React.useCallback(() => {
      timersRef.current.forEach((id) => clearTimeout(id));
      timersRef.current = [];
    }, []);

    React.useEffect(() => {
      return () => {
        clearTimers();
      };
    }, [clearTimers]);

    const scheduleTimer = React.useCallback((fn: () => void, delayMs: number) => {
      const id = setTimeout(() => {
        timersRef.current = timersRef.current.filter((t) => t !== id);
        fn();
      }, delayMs);
      timersRef.current.push(id);
    }, []);

    const revealDuration = prefersReducedMotion ? 50 : 650;

    const handleOpen = React.useCallback(() => {
      if (isAnimating || isOpen) return;
      clearTimers();
      setIsAnimating(true);
      setIsOpen(true);
      scheduleTimer(() => {
        setLetterRevealed(true);
        onLetterReveal?.();
        setIsAnimating(false);
      }, revealDuration);
    }, [clearTimers, isAnimating, isOpen, onLetterReveal, revealDuration, scheduleTimer]);

    const handleClose = React.useCallback(() => {
      if (isAnimating || !isOpen) return;
      clearTimers();
      setIsAnimating(true);
      setLetterRevealed(false);
      scheduleTimer(() => {
        setIsOpen(false);
        setIsAnimating(false);
        onClose?.();
      }, revealDuration);
    }, [clearTimers, isAnimating, isOpen, onClose, revealDuration, scheduleTimer]);

    const handleReplay = React.useCallback(() => {
      clearTimers();
      setIsAnimating(true);
      setLetterRevealed(false);
      setIsOpen(false);
      scheduleTimer(() => {
        setIsOpen(true);
        scheduleTimer(() => {
          setLetterRevealed(true);
          onLetterReveal?.();
          setIsAnimating(false);
        }, revealDuration);
      }, prefersReducedMotion ? 50 : 250);
    }, [clearTimers, onLetterReveal, prefersReducedMotion, revealDuration, scheduleTimer]);

    const { back: backRotation, front: frontRotation } = getFlapRotations(isOpen);
    const letterY = isOpen ? -24 : 0;
    const isApology = templateId === 'apology';
    const displayRecipient = recipientName?.trim() || 'My dearest';
    const displayMessage =
      message?.trim() || 'Your heartfelt message will appear here once written.';

    return (
      <div className="relative w-full max-w-md mx-auto group">
        {/* Ambient floating petals when motion is allowed */}
        {!prefersReducedMotion && (
          <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="absolute rounded-full bg-al-hot-pink/20 w-3 h-3 animate-petal-fall"
                style={{
                  top: `${i * 18}%`,
                  left: `${i * 18}%`,
                  animationDuration: `${8 + i * 2}s`,
                  animationDelay: `${i * 1.2}s`,
                }}
              />
            ))}
          </div>
        )}

        {/* Entrance animation wrapper with explicit envelope height */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { type: 'spring', stiffness: 300, damping: 30 }
          }
          className="relative w-full min-h-[360px] sm:min-h-[400px]"
        >
          {/* Envelope shadow */}
          <div
            className="absolute -bottom-5 left-1/2 -translate-x-1/2 w-3/4 h-2 bg-black/10 blur-md rounded-full"
            style={{ opacity: isOpen ? 0.2 : 0.5, transition: 'opacity 0.3s ease' }}
          />

          {/* Inner letter card */}
          <motion.div
            className="absolute inset-0 border border-al-border rounded-2xl shadow-al overflow-hidden"
            style={{ backgroundColor: envelopeColor, transformOrigin: 'bottom center', zIndex: 5 }}
            initial={{ y: 0 }}
            animate={{ y: letterY }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { type: 'spring', stiffness: 250, damping: 28 }
            }
          >
            <div className="h-full p-8 sm:p-10 flex flex-col items-center justify-center text-center">
              <WaxSeal
                size={52}
                color={waxSealColor}
                isOpen={isOpen}
                className={prefersReducedMotion ? 'mb-5' : 'mb-5 animate-float'}
              />
              <div className="font-script text-3xl text-al-forest-deep mb-2">
                {displayRecipient},
              </div>
              {letterTitle && (
                <div className="font-display text-lg font-semibold text-al-forest mb-2">
                  {letterTitle}
                </div>
              )}
              <p className="text-al-muted text-sm italic font-body max-w-xs">
                Tap the wax seal to open your letter...
              </p>
            </div>
          </motion.div>

          {/* Back flap */}
          <motion.div
            className="absolute inset-0 rounded-2xl shadow-al overflow-hidden pointer-events-none opacity-85"
            style={{
              backgroundColor: isApology ? '#D8E3D1' : waxSealColor,
              transformOrigin: 'top center',
              zIndex: 10,
            }}
            initial={{ rotate: 0 }}
            animate={{ rotate: backRotation }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { type: 'spring', stiffness: 350, damping: 32 }
            }
          />

          {/* Front flap */}
          <motion.div
            className="absolute inset-0 bg-al-parchment border-t border-al-border rounded-2xl shadow-lg overflow-hidden pointer-events-none"
            style={{ transformOrigin: 'top center', zIndex: 20 }}
            initial={{ rotate: 0 }}
            animate={{ rotate: frontRotation }}
            transition={
              prefersReducedMotion
                ? { duration: 0.01 }
                : { type: 'spring', stiffness: 350, damping: 32 }
            }
          >
            <div className="h-full flex flex-col items-center justify-end pb-8 px-6 text-center">
              <span className="text-xs uppercase tracking-[0.2em] text-al-muted font-body">
                Addressed To
              </span>
              <span className="font-script text-3xl text-al-forest-deep mt-1">
                {displayRecipient}
              </span>
            </div>
          </motion.div>

          {/* Single accessible open trigger + WaxSeal on closed envelope */}
          {!isOpen && (
            <button
              type="button"
              onClick={handleOpen}
              disabled={isAnimating}
              aria-label={`Open envelope addressed to ${displayRecipient}`}
              className="absolute inset-0 z-30 flex items-center justify-center rounded-2xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-al-antique-gold focus-visible:ring-offset-2"
            >
              <motion.span
                className="inline-flex items-center justify-center -translate-y-8"
                whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
              >
                <WaxSeal size={60} color={waxSealColor} isOpen={false} />
              </motion.span>
            </button>
          )}
        </motion.div>

        {/* Replay control while animating or revealed */}
        {isOpen && (
          <div className="mt-4 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleReplay}
              className="px-3 py-1.5 rounded-full text-xs font-body font-medium bg-al-parchment text-al-forest-deep border border-al-border hover:bg-al-cream transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-al-antique-gold"
              aria-label="Replay envelope animation"
            >
              ↻ Replay Envelope
            </button>
            {letterRevealed && (
              <button
                type="button"
                onClick={handleClose}
                className="px-3 py-1.5 rounded-full text-xs font-body font-medium text-al-hot-pink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-al-hot-pink"
              >
                Close Envelope
              </button>
            )}
          </div>
        )}

        {/* Revealed letter content */}
        <AnimatePresence>
          {letterRevealed && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.25 }}
              className="absolute inset-x-0 top-0 min-h-[360px] sm:min-h-[400px] z-40 flex flex-col items-center justify-center p-8 bg-al-cream-light/95 backdrop-blur-sm rounded-2xl border border-al-border shadow-al"
            >
              <div className="text-center max-w-md space-y-4 overflow-y-auto max-h-[320px] px-2">
                <p className="font-script text-3xl text-al-forest-deep">
                  {displayRecipient},
                </p>
                {letterTitle && (
                  <h4 className="font-display text-xl font-bold text-al-forest">
                    {letterTitle}
                  </h4>
                )}
                <p
                  className={`font-body text-al-ink text-sm sm:text-base leading-relaxed whitespace-pre-wrap ${
                    isApology ? 'font-display italic' : ''
                  }`}
                >
                  {displayMessage}
                </p>
                <p className="pt-2 font-script text-xl text-al-hot-pink">
                  {closingSignature?.trim() ? `— ${closingSignature.trim()}` : '— With love'}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

Envelope.displayName = 'Envelope';
export default Envelope;
