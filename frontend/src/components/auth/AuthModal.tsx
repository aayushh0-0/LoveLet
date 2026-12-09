import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import * as React from 'react';
import { useReducedMotion } from '../../hooks/useMedia';
import { useAuthStore } from '../../stores/auth';
import FallingParticles from '../FallingParticles';
import LaceLetterCard from './LaceLetterCard';
import SignInLetterContent from './SignInLetterContent';
import VintageEnvelope from './VintageEnvelope';

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/**
 * Compact vintage Keepsake Box Sign-In modal pairing a warm rounded parchment
 * dialog frame with a scaled layered burgundy envelope + lace-edged letter.
 */
const AuthModal: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const isAuthModalOpen = useAuthStore((state) => state.isAuthModalOpen);
  const authPromptReason = useAuthStore((state) => state.authPromptReason);
  const pendingIntent = useAuthStore((state) => state.pendingIntent);
  const error = useAuthStore((state) => state.error);
  const isConfigured = useAuthStore((state) => state.isConfigured);
  const closeAuthModal = useAuthStore((state) => state.closeAuthModal);

  const closeBtnRef = React.useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    if (!isAuthModalOpen) {
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
      return undefined;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 60);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeAuthModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isAuthModalOpen, closeAuthModal]);

  const handleLocalDraftContinue = () => {
    closeAuthModal();
  };

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <motion.div
          id="compact-signin-modal"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.24 }}
          className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-5 bg-[#241315]/55 backdrop-blur-sm overflow-y-auto overflow-x-hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeAuthModal();
            }
          }}
        >
          {/* Gentle brief atmospheric autumn leaves & gold sparkles around backdrop */}
          <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-75">
            <FallingParticles
              particleTypes={['maple', 'blossom']}
              density={0.35}
              animationSpeed={0.8}
              includeSparkles
            />
          </div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 14 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.34, ease: EASE_OUT }}
            className="collection-sheet relative z-10 my-auto w-full max-w-[580px] rounded-[22px] border border-[#C9A86A]/75 p-2 sm:p-3 shadow-[0_32px_80px_rgba(24,8,10,0.48)]"
          >
            {/* Parchment Inner Modal Surface */}
            <div className="relative rounded-[16px] border border-[#C9A86A]/45 bg-[#FAF0DC]/95 px-3 pt-9 pb-6 sm:px-6 sm:pt-10 sm:pb-7 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[6px] rounded-[12px] border border-[#C9A86A]/25"
              />

              {/* Subtle Decorative Drifting Leaf Accents on Modal Corners */}
              <svg
                aria-hidden="true"
                viewBox="0 0 36 36"
                className="pointer-events-none hidden sm:block absolute left-3 top-4 w-7 h-7 text-[#9C4234]/75 -rotate-12"
                fill="currentColor"
              >
                <path d="M18 3L21 11L28 9L24 16L31 19L23 23L25 29L18 26L11 29L13 23L5 19L12 16L8 9L15 11Z" />
              </svg>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="pointer-events-none hidden sm:block absolute right-10 bottom-5 w-5 h-5 text-[#B45348]/65 rotate-45"
                fill="currentColor"
              >
                <path d="M12 2.5C15.8 5.2 18.5 10.2 17.4 15.2C16.5 19.2 13.8 21.5 12 21.5C10.2 21.5 7.5 19.2 6.6 15.2C5.5 10.2 8.2 5.2 12 2.5Z" />
              </svg>

              {/* Top-Right Close Button */}
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeAuthModal}
                aria-label="Close sign-in dialog"
                className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C9A86A]/65 bg-[#FFFDF8]/90 text-[#493126] hover:bg-[#F5E9D5] hover:text-[#76242B] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B]/45"
              >
                <X className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              </button>

              {/* Miniature Physical Burgundy Envelope + Ornate Lace Letter Inside Modal */}
              <div className="relative z-10">
                <VintageEnvelope variant="compact">
                  <LaceLetterCard variant="compact">
                    <SignInLetterContent
                      variant="compact"
                      headingId="auth-modal-title"
                      isConfigured={isConfigured}
                      error={error}
                      subtitle={authPromptReason}
                      pendingIntent={pendingIntent ?? undefined}
                      onLocalDraftClick={handleLocalDraftContinue}
                    />
                  </LaceLetterCard>
                </VintageEnvelope>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AuthModal;
