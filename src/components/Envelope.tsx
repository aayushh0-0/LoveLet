import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import * as React from 'react';
import { useId } from 'react';
import WaxSeal from './ui/WaxSeal';

interface EnvelopeProps {
  recipientName?: string;
  onLetterReveal?: () => void;
}

interface FlapRotation {
  back: number;
  front: number;
}

const getFlapRotations = (isOpen: boolean): FlapRotation =>
  isOpen ? { back: -135, front: -135 } : { back: 0, front: 0 };

const Envelope = React.memo(({ recipientName, onLetterReveal }: EnvelopeProps) => {
  const prefersReducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = React.useState(false);
  const [letterRevealed, setLetterRevealed] = React.useState(false);
  const [isAnimating, setIsAnimating] = React.useState(false);
  const gradientId = useId().replace(/:/g, '-');

  const handleOpen = () => {
    if (isAnimating || isOpen) return;
    setIsAnimating(true);
    setIsOpen(true);
    setTimeout(() => {
      setLetterRevealed(true);
      onLetterReveal?.();
      setIsAnimating(false);
    }, 700);
  };

  const handleClose = () => {
    if (isAnimating || !isOpen) return;
    setIsAnimating(true);
    setLetterRevealed(false);
    setTimeout(() => {
      setIsOpen(false);
      setIsAnimating(false);
    }, 700);
  };

  const handleReplay = () => {
    if (isAnimating || isOpen) return;
    setIsAnimating(true);
    setTimeout(() => {
      setIsAnimating(false);
    }, 50);
  };

  const { back: backRotation, front: frontRotation } = getFlapRotations(isOpen);
  const letterY = isOpen ? 140 : 0;

  return (
    <div className="relative w-full max-w-md mx-auto group">
      {/* Floating petals background */}
      <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none reduce-motion">
        {[1, 2, 3, 4, 5].map((i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-pink-200/40 w-3 h-3"
            style={{
              top: `${i * 20}%`,
              left: `${i * 18}%`,
              animation: `petalFall ${8 + i * 2}s linear infinite`,
              animationDelay: `${i * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Entrance animation wrapper */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 30,
          ...(prefersReducedMotion && { duration: 0.01 }),
        }}
        className="relative w-full"
      >
        {/* Envelope shadow */}
        <div
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-3/4 h-2 bg-black/10 blur-md rounded-full"
          style={{ opacity: isOpen ? 0.2 : 0.5, transition: 'opacity 0.3s ease' }}
        />

        {/* The letter content */}
        <motion.div
          className="absolute inset-0 bg-butter-50 border border-forest-200 rounded-2xl shadow-xl overflow-hidden"
          initial={{ y: 0 }}
          animate={{ y: letterY }}
          transition={{
            type: 'spring',
            stiffness: 250,
            damping: 28,
            ...(prefersReducedMotion && { duration: 0.01 }),
          }}
          style={{ transformOrigin: 'bottom center', zIndex: 5 }}
        >
          <div className="h-full p-10 flex flex-col items-center justify-center text-center">
            <WaxSeal size={56} color="#FF3EA5" className="mb-6 animate-float" />
            {recipientName && (
              <div className="font-display text-2xl font-bold text-forest-800 mb-3 italic">
                {recipientName}
              </div>
            )}
            <p className="text-forest-600 text-sm italic font-body max-w-xs">
              Your letter awaits...
            </p>
          </div>
        </motion.div>

        {/* Back flap */}
        <motion.div
          className="absolute inset-0 bg-pink-default rounded-2xl shadow-xl overflow-hidden"
          initial={{ rotate: 0 }}
          animate={{ rotate: backRotation }}
          transition={{
            type: 'spring',
            stiffness: 350,
            damping: 32,
            ...(prefersReducedMotion && { duration: 0.01 }),
          }}
          style={{ transformOrigin: 'top center', zIndex: 10 }}
        />

        {/* Front flap */}
        <motion.div
          className="absolute inset-0 bg-butter-100 border-t border-forest-100 rounded-2xl shadow-lg overflow-hidden"
          initial={{ rotate: 0 }}
          animate={{ rotate: frontRotation }}
          transition={{
            type: 'spring',
            stiffness: 350,
            damping: 32,
            ...(prefersReducedMotion && { duration: 0.01 }),
          }}
          style={{ transformOrigin: 'top center', zIndex: 20 }}
        />

        {/* Wax seal on flap */}
        <motion.div
          className={`absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 cursor-pointer ${
            isAnimating ? 'opacity-50 pointer-events-none' : 'hover:scale-110 transition-transform'
          }`}
          onClick={handleOpen}
          animate={{ scale: isOpen ? 0.7 : 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          aria-label={isOpen ? 'Close envelope' : 'Open envelope'}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpen();
            }
          }}
        >
          <svg width="56" height="56" viewBox="0 0 100 100">
            <defs>
              <radialGradient id={`sealGradient-${gradientId}`} cx="50%" cy="50%" r="50%" fx="30%" fy="30%">
                <stop offset="0%" stopColor="#FF3EA5" />
                <stop offset="100%" stopColor="#B01E7C" />
              </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="40" fill={`url(#sealGradient-${gradientId})`} stroke="#8A0A5A" strokeWidth="2" />
            <circle cx="50" cy="50" r="8" fill="#E658C3" opacity={0.8} />
          </svg>
          <span className="sr-only">{isOpen ? 'Close' : 'Open'}</span>
        </motion.div>

        {/* Open button overlay */}
        {!isOpen && (
          <button
            onClick={handleOpen}
            className="absolute inset-0 z-40 bg-transparent cursor-pointer"
            aria-label="Open envelope"
          />
        )}

        {/* Controls when open */}
        {isOpen && !letterRevealed && (
          <div className="absolute bottom-4 right-4 z-40 flex gap-2">
            <button
              onClick={handleReplay}
              className="p-2 rounded-full bg-pink-default/10 text-pink-default hover:bg-pink-default hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-default"
              aria-label="Replay animation"
            >
              ↻
            </button>
          </div>
        )}
      </motion.div>

      {/* Revealed letter content */}
      <AnimatePresence>
        {letterRevealed && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center p-8 bg-butter-100/95 backdrop-blur-sm rounded-2xl border border-forest-200/50"
          >
            <div className="text-center max-w-md">
              <p className="font-display text-lg md:text-xl italic text-forest-800 mb-6 leading-relaxed">
                My dearest,
              </p>
              <p className="font-body text-forest-600 text-sm leading-relaxed mb-6">
                Thank you for being a light in my life. Every moment with you feels like
                a page from a beautiful story — one I want to keep reading forever.
              </p>
              <p className="font-display text-base text-pink-default italic">
                — With all my love
              </p>
            </div>
            <button
              onClick={handleClose}
              className="mt-4 text-xs font-body text-pink-default hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-default focus-visible:ring-offset-2"
            >
              Close letter
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

Envelope.displayName = 'Envelope';
export default Envelope;
