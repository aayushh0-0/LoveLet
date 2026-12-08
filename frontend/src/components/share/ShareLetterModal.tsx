import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import * as React from 'react';
import type { CloudLetterSummary } from '@letters/shared';
import { useReducedMotion } from '../../hooks/useMedia';
import ShareLetterPanel from './ShareLetterPanel';

export interface ShareLetterModalProps {
  letter: CloudLetterSummary | null;
  isBusy: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  onPublish: (letter: CloudLetterSummary) => void | Promise<void>;
  onUnpublish: (letter: CloudLetterSummary) => void | Promise<void>;
}

const ShareLetterModal: React.FC<ShareLetterModalProps> = ({
  letter,
  isBusy,
  errorMessage,
  onClose,
  onPublish,
  onUnpublish,
}) => {
  const prefersReducedMotion = useReducedMotion();

  React.useEffect(() => {
    if (!letter) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isBusy) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [letter, isBusy, onClose]);

  const isPublishedWithToken =
    Boolean(letter && letter.status === 'published' && letter.shareToken);

  return (
    <AnimatePresence>
      {letter && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-modal-title"
          className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-[#241315]/50 backdrop-blur-sm p-2.5 sm:p-4 overflow-y-auto overflow-x-hidden"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
            className="collection-sheet relative w-full max-w-2xl rounded-[20px] border border-[#C9A86A]/75 p-2 sm:p-3.5 shadow-[0_28px_72px_rgba(34,10,14,0.42)] my-auto"
          >
            <div className="relative rounded-[14px] border border-[#C9A86A]/45 bg-[#FFF6D0]/90 px-4 py-5 sm:px-7 sm:py-7">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[6px] rounded-[10px] border border-[#C9A86A]/25"
              />

              <div className="relative z-10 flex items-start justify-between gap-4 pb-4">
                <div className="min-w-0">
                  <span className="font-label text-[10px] font-bold uppercase tracking-[0.22em] text-[#8F7648]">
                    Keepsake Sharing
                  </span>
                  <h2
                    id="share-modal-title"
                    className="truncate font-headline italic text-2xl sm:text-[28px] font-semibold text-[#3C3325]"
                  >
                    {letter.title.trim() || 'Untitled Keepsake'}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  disabled={isBusy}
                  aria-label="Close share dialog"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C9A86A]/65 bg-[#FFFDF8] text-[#493126] hover:bg-[#F5E9D5] transition-colors"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="relative z-10">
                <ShareLetterPanel
                  letterTitle={letter.title}
                  recipientName={letter.recipientName}
                  isPublished={isPublishedWithToken}
                  shareToken={letter.shareToken ?? null}
                  publishedAt={letter.publishedAt ?? null}
                  isBusy={isBusy}
                  errorMessage={errorMessage}
                  onConfirmPublish={() => onPublish(letter)}
                  onConfirmUnpublish={() => onUnpublish(letter)}
                  onCancel={onClose}
                />
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ShareLetterModal;
