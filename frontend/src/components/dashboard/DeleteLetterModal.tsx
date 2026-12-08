import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import * as React from 'react';
import type { CloudLetterSummary } from '@letters/shared';
import { useReducedMotion } from '../../hooks/useMedia';

interface DeleteLetterModalProps {
  letter: CloudLetterSummary | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: (id: string) => void;
}

const DeleteLetterModal: React.FC<DeleteLetterModalProps> = ({
  letter,
  isDeleting,
  onCancel,
  onConfirm,
}) => {
  const prefersReducedMotion = useReducedMotion();

  React.useEffect(() => {
    if (!letter) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [letter, isDeleting, onCancel]);

  return (
    <AnimatePresence>
      {letter && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-letter-title"
          className="fixed inset-0 z-50 bg-[#2A1812]/55 backdrop-blur-sm flex items-start sm:items-center justify-center p-4 overflow-y-auto overflow-x-hidden"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.18 }}
            className="relative w-full max-w-md my-auto rounded-2xl border-2 border-[#C9A86A] bg-[#FAF1DE] p-5 sm:p-7 shadow-2xl text-center"
          >
            <div
              className="pointer-events-none absolute inset-[5px] rounded-xl border border-[#C9A86A]/45"
              aria-hidden="true"
            />
            <button
              type="button"
              disabled={isDeleting}
              onClick={onCancel}
              aria-label="Close delete confirmation"
              className="absolute top-3.5 right-3.5 h-8 w-8 rounded-full border border-[#C9A86A]/70 bg-[#FFFDF8] text-[#3C3325] hover:text-[#76242B] inline-flex items-center justify-center disabled:opacity-50"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="relative z-10 space-y-4">
              <div className="mx-auto h-11 w-11 rounded-full bg-[#76242B]/12 border border-[#76242B]/30 flex items-center justify-center text-[#76242B]">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>

              <div className="space-y-1.5">
                <h2
                  id="delete-letter-title"
                  className="font-headline italic text-[26px] font-semibold text-[#76242B] leading-tight"
                >
                  Remove This Keepsake?
                </h2>
                <p className="font-lora text-sm text-[#3C3325]/85">
                  &ldquo;{letter.title.trim() || 'Untitled Keepsake'}&rdquo; will be permanently
                  deleted from your keepsake box. This action cannot be undone.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={onCancel}
                  className="rounded-full border border-[#C9A86A] bg-[#FFFDF8] px-5 py-2 font-label text-[13px] font-semibold text-[#3C3325] hover:bg-[#F5E9D5] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => onConfirm(letter.id)}
                  className="rounded-full bg-[#76242B] border border-[#4A1018] px-5 py-2 font-label text-[13px] font-semibold text-[#FFF6D0] hover:bg-[#5E1A20] inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isDeleting ? 'Deleting...' : 'Confirm Delete'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default DeleteLetterModal;
