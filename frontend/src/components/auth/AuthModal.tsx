import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Button from '../ui/Button';
import Card from '../ui/Card';
import WaxSeal from '../ui/WaxSeal';
import GoogleSignInButton from './GoogleSignInButton';
import { useAuthStore } from '../../stores/auth';

const AuthModal: React.FC = () => {
  const isAuthModalOpen = useAuthStore((state) => state.isAuthModalOpen);
  const authPromptReason = useAuthStore((state) => state.authPromptReason);
  const pendingIntent = useAuthStore((state) => state.pendingIntent);
  const error = useAuthStore((state) => state.error);
  const closeAuthModal = useAuthStore((state) => state.closeAuthModal);

  React.useEffect(() => {
    if (!isAuthModalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeAuthModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 bg-al-forest-deep/40 backdrop-blur-sm overflow-y-auto overflow-x-hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-md my-auto"
          >
            <Card variant="paper" padding="lg" className="relative space-y-5 text-center">
              <button
                type="button"
                onClick={closeAuthModal}
                aria-label="Close sign-in dialog"
                className="absolute top-4 right-4 w-8 h-8 rounded-full text-al-muted hover:text-al-forest-deep hover:bg-al-parchment transition-colors"
              >
                ✕
              </button>

              <div className="flex justify-center">
                <WaxSeal size={52} color="#FF3EA5" />
              </div>

              <div className="space-y-2">
                <h3
                  id="auth-modal-title"
                  className="text-2xl font-display font-bold text-al-forest-deep"
                >
                  Save &amp; Share Your Keepsake
                </h3>
                <p className="text-sm font-body text-al-muted leading-relaxed">
                  {authPromptReason ||
                    'Sign in with Google to save your letter to the cloud, access your dashboard, and publish shareable links.'}
                </p>
                <p className="text-xs font-body text-al-forest bg-al-sage/40 border border-al-sage rounded-xl px-3 py-2">
                  Your current draft is safely saved locally in this browser and will stay intact after sign-in.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="text-xs font-body text-al-hot-pink bg-al-hot-pink/10 border border-al-hot-pink/30 rounded-xl px-3 py-2 text-left"
                >
                  {error}
                </div>
              )}

              <div className="space-y-3 pt-1">
                <GoogleSignInButton intent={pendingIntent ?? undefined} />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={closeAuthModal}
                  className="w-full"
                >
                  Keep editing locally
                </Button>
              </div>
            </Card>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AuthModal;
