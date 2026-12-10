import { motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import * as React from 'react';
import { useReducedMotion } from '../../hooks/useMedia';

export interface ConfirmActionModalProps {
  isOpen: boolean;
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  confirmButtonId?: string;
  cancelButtonId?: string;
  isBusy?: boolean;
  busyLabel?: string;
  errorMessage?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

const ConfirmActionModal: React.FC<ConfirmActionModalProps> = ({
  isOpen,
  id,
  eyebrow,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  confirmButtonId,
  cancelButtonId,
  isBusy = false,
  busyLabel = 'Please wait...',
  errorMessage = null,
  onCancel,
  onConfirm,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const titleId = `${id}-title`;
  const descId = `${id}-description`;

  React.useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isBusy) {
        event.preventDefault();
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isBusy, onCancel]);

  if (!isOpen) return null;

  return (
    <motion.div
      id={id}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descId}
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.16 }}
      onClick={() => {
        if (!isBusy) onCancel();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A1517]/55 backdrop-blur-[2px] p-4"
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : 0.2,
          ease: [0.22, 1, 0.36, 1],
        }}
        onClick={(event) => event.stopPropagation()}
        className="parchment-letter-sheet relative w-full max-w-md rounded-2xl border border-[#B89458]/85 bg-[#F7EBD5] p-6 sm:p-7 shadow-[0_24px_60px_rgba(42,21,23,0.42)]"
      >
            {/* Subtle Double Antique-Gold Borders */}
            <div
              className="pointer-events-none absolute inset-[6px] rounded-[13px] border border-[#D6BD8A]/85"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-[10px] rounded-[10px] border border-[#A67C52]/20"
              aria-hidden="true"
            />

            <button
              type="button"
              onClick={onCancel}
              disabled={isBusy}
              aria-label={`Close ${title}`}
              className="btn-vintage-icon absolute right-4 top-4 z-10 h-8 w-8 rounded-full disabled:opacity-50"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="relative z-10 pr-4">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#B89458]/60 bg-[#FFFDF8]/85 px-3 py-0.5 text-[#76242B]">
                <Sparkles className="h-3 w-3 text-[#B89458]" aria-hidden="true" />
                <span className="font-label text-[10px] font-bold uppercase tracking-[0.18em]">
                  {eyebrow}
                </span>
              </div>

              <h2
                id={titleId}
                className="mt-3 font-serif-editorial text-2xl sm:text-[26px] font-bold text-[#76242B] leading-snug"
              >
                {title}
              </h2>

              <p
                id={descId}
                className="mt-2 font-body text-[15px] leading-relaxed text-[#493126]"
              >
                {description}
              </p>

              {errorMessage && (
                <p
                  role="alert"
                  className="mt-3 rounded-lg border border-[#76242B]/35 bg-[#FFD9E5]/60 px-3 py-2 font-label text-xs font-medium text-[#76242B]"
                >
                  {errorMessage}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  id={cancelButtonId}
                  onClick={onCancel}
                  disabled={isBusy}
                  className="btn-vintage-secondary px-4 py-2 font-label text-xs sm:text-[13px] font-semibold disabled:opacity-55"
                >
                  {cancelLabel}
                </button>
                <button
                  type="button"
                  id={confirmButtonId}
                  onClick={onConfirm}
                  disabled={isBusy}
                  className="btn-vintage-primary px-5 py-2 font-label text-xs sm:text-[13px] font-bold disabled:opacity-60"
                >
                  {isBusy ? busyLabel : confirmLabel}
                </button>
              </div>
            </div>
      </motion.div>
    </motion.div>
  );
};

export default ConfirmActionModal;
