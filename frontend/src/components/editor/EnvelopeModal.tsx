import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { EnvelopeConfig, EnvironmentalEffect, TemplateId } from '@letters/shared';
import Envelope from '../Envelope';
import FallingParticles from '../FallingParticles';
import { useReducedMotion } from '../../hooks/useMedia';

const EFFECT_PARTICLE_MAP: Record<Exclude<EnvironmentalEffect, 'none'>, ('maple' | 'blossom')[]> = {
  petals: ['blossom'],
  maple: ['maple'],
  both: ['maple', 'blossom'],
};

interface EnvelopeModalProps {
  isOpen: boolean;
  recipientName: string;
  letterTitle: string;
  message: string;
  closingSignature: string;
  templateId: TemplateId;
  envelopeConfig: EnvelopeConfig;
  environmentalEffect: EnvironmentalEffect;
  onClose: () => void;
}

const EnvelopeModal: React.FC<EnvelopeModalProps> = ({
  isOpen,
  recipientName,
  letterTitle,
  message,
  closingSignature,
  templateId,
  envelopeConfig,
  environmentalEffect,
  onClose,
}) => {
  const prefersReducedMotion = useReducedMotion();

  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          id="envelope-modal"
          className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-gutter-md sm:p-gutter-lg overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
            className="relative max-w-2xl w-full rounded-lg border border-antique-gold bg-parchment p-gutter-lg sm:p-gutter-xl letter-shadow flex flex-col gap-gutter-lg overflow-hidden my-auto"
          >
            {environmentalEffect !== 'none' && (
              <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                <FallingParticles
                  particleTypes={EFFECT_PARTICLE_MAP[environmentalEffect]}
                  density={0.45}
                  animationSpeed={0.85}
                />
              </div>
            )}

            <div className="relative z-10 flex items-start justify-between gap-gutter-md">
              <div>
                <h2 id="modal-title" className="font-headline text-headline-lg text-on-surface">
                  Sealed for Delivery
                </h2>
                <p className="font-label text-body-md text-on-surface-variant mt-gutter-xs">
                  Tap the wax seal below to preview how your recipient opens this keepsake.
                </p>
              </div>
              <button
                type="button"
                id="btn-close-modal"
                onClick={onClose}
                aria-label="Close envelope preview"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C5A16A]/65 bg-[#FFFDF8] text-[#493126] hover:bg-[#F8E8D0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/40"
              >
                <X className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              </button>
            </div>

            <div className="relative z-10 py-gutter-sm">
              <Envelope
                recipientName={recipientName}
                letterTitle={letterTitle}
                message={message}
                closingSignature={closingSignature}
                templateId={templateId}
                envelopeColor={envelopeConfig.envelopeColor}
                waxSealColor={envelopeConfig.waxSealColor}
              />
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-xs border-t border-antique-gold/30">
              <div>
                <p className="font-label text-label-sm text-on-surface-variant">Addressed to</p>
                <p id="modal-recipient" className="font-script text-script-md text-on-surface">
                  {recipientName.trim() || 'Dear Friend'}
                </p>
              </div>
              <button
                type="button"
                id="btn-back-edit"
                onClick={onClose}
                className="inline-flex items-center gap-gutter-sm rounded-full bg-primary px-gutter-lg py-gutter-sm text-on-primary hover:bg-on-primary-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-antique-gold"
              >
                <span className="font-label text-label-lg">Back to Letter</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default EnvelopeModal;
