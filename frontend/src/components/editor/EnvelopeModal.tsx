import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Globe, QrCode, X } from 'lucide-react';
import * as React from 'react';
import type { EnvelopeConfig, EnvironmentalEffect, TemplateId } from '@letters/shared';
import { useReducedMotion } from '../../hooks/useMedia';
import Envelope, { type EnvelopeVisualStage } from '../Envelope';
import FallingParticles from '../FallingParticles';
import ShareLetterPanel from '../share/ShareLetterPanel';

const EFFECT_PARTICLE_MAP: Record<EnvironmentalEffect, ('maple' | 'blossom')[]> = {
  petals: ['blossom'],
  maple: ['maple'],
  both: ['maple', 'blossom'],
  none: ['maple', 'blossom'],
};

export interface EnvelopeModalPublishState {
  isAuthenticated: boolean;
  isPublished: boolean;
  shareToken: string | null;
  publishedAt: string | null;
  isBusy: boolean;
  errorMessage?: string | null;
  openWithPublishStep?: boolean;
  onConfirmPublish: () => void | Promise<void>;
  onConfirmUnpublish?: () => void | Promise<void>;
  onRequireSignIn?: () => void;
}

interface EnvelopeModalProps {
  isOpen: boolean;
  recipientName: string;
  letterTitle: string;
  message: string;
  closingSignature: string;
  templateId: TemplateId;
  envelopeConfig: EnvelopeConfig;
  environmentalEffect: EnvironmentalEffect;
  publishState?: EnvelopeModalPublishState;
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
  publishState,
  onClose,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = React.useState<EnvelopeVisualStage>('closed');
  const [hasJustSealed, setHasJustSealed] = React.useState(false);
  const [showPublishPanel, setShowPublishPanel] = React.useState(false);

  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;
  const openWithPublishRef = React.useRef(Boolean(publishState?.openWithPublishStep));
  openWithPublishRef.current = Boolean(publishState?.openWithPublishStep);

  React.useEffect(() => {
    if (!isOpen) {
      setStage('closed');
      setHasJustSealed(false);
      setShowPublishPanel(false);
      return undefined;
    }

    setShowPublishPanel(openWithPublishRef.current);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const handleStageChange = React.useCallback(
    (nextStage: EnvelopeVisualStage, sealedFlag: boolean) => {
      setStage(nextStage);
      setHasJustSealed(sealedFlag);
      if (sealedFlag) {
        // Keep envelope celebration visible; user can click Publish & Share right below
      }
    },
    []
  );

  const handlePublishTrigger = () => {
    if (!publishState) return;
    if (!publishState.isAuthenticated) {
      publishState.onRequireSignIn?.();
      return;
    }
    setShowPublishPanel(true);
  };

  const particleTypes = EFFECT_PARTICLE_MAP[environmentalEffect ?? 'both'];

  const subtitleText = showPublishPanel
    ? publishState?.isPublished && publishState?.shareToken
      ? 'Share your published keepsake link or QR code with your recipient.'
      : 'Confirm publishing to generate a private shareable link and QR code.'
    : stage === 'opened'
      ? 'Click Seal the Letter below when you are ready to fold and stamp it closed.'
      : hasJustSealed
        ? 'Your keepsake is tucked neatly inside its burgundy envelope and sealed with love.'
        : 'Break the embossed burgundy wax seal below to preview how your recipient opens this keepsake.';

  const canShowPublishCta = Boolean(publishState) && !showPublishPanel && stage === 'closed';
  const isAlreadyPublished = Boolean(publishState?.isPublished && publishState?.shareToken);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          id="envelope-modal"
          className="fixed inset-0 z-50 bg-[#241315]/50 backdrop-blur-sm flex items-start sm:items-center justify-center p-2.5 sm:p-6 overflow-y-auto overflow-x-hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          {/* Single Continuous Falling Maple Leaves, Cherry Blossoms & Gold Sparkles */}
          <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
            <FallingParticles
              particleTypes={particleTypes}
              density={0.65}
              animationSpeed={0.92}
              includeSparkles
            />
          </div>

          {/* Centred Vintage Parchment Modal Sheet */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.24 }}
            className="collection-sheet relative z-10 max-w-2xl w-full rounded-[20px] border border-[#C9A86A]/75 p-2 sm:p-3.5 shadow-[0_28px_72px_rgba(34,10,14,0.45)] my-auto"
          >
            {/* Double Antique-Gold Inner Stationery Frame */}
            <div className="relative rounded-[14px] border border-[#C9A86A]/45 bg-[#FFF6D0]/85 px-4 py-5 sm:px-8 sm:py-7 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[6px] rounded-[10px] border border-[#C9A86A]/25"
              />

              {/* Delicate Botanical Corner Ornaments */}
              <svg
                width="68"
                height="68"
                viewBox="0 0 68 68"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-3 z-[2] text-[#C9A86A]/60"
              >
                <path
                  d="M6 34 C8 18 18 8 34 6 M10 24 C16 20 20 16 24 10"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <circle cx="10" cy="10" r="2" fill="currentColor" />
              </svg>
              <svg
                width="68"
                height="68"
                viewBox="0 0 68 68"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 right-3 z-[2] rotate-180 text-[#C9A86A]/60"
              >
                <path
                  d="M6 34 C8 18 18 8 34 6 M10 24 C16 20 20 16 24 10"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <circle cx="10" cy="10" r="2" fill="currentColor" />
              </svg>

              {/* Modal Header */}
              <div className="relative z-10 flex items-start justify-between gap-4 border-b border-[#C9A86A]/35 pb-4">
                <div>
                  <span className="font-label text-[10px] font-bold uppercase tracking-[0.24em] text-[#8F7648]">
                    Heirloom Keepsake Delivery
                  </span>
                  <h2
                    id="modal-title"
                    className="mt-0.5 font-headline italic text-2xl sm:text-[30px] font-semibold text-[#3C3325] leading-tight"
                  >
                    Seal Your Letter
                  </h2>
                  <p className="font-lora text-xs sm:text-sm text-[#6E5C3E] mt-1">
                    {subtitleText}
                  </p>
                </div>

                <button
                  type="button"
                  id="btn-close-modal"
                  onClick={onClose}
                  aria-label="Close envelope preview"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C9A86A]/65 bg-[#FFFDF8] text-[#493126] hover:bg-[#F5E9D5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B]/40"
                >
                  <X className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                </button>
              </div>

              {/* Centerpiece: Envelope Stage OR Publish & Share Panel */}
              <div className="relative z-10 py-4 sm:py-5">
                {!showPublishPanel ? (
                  <>
                    <Envelope
                      recipientName={recipientName}
                      letterTitle={letterTitle}
                      message={message}
                      closingSignature={closingSignature}
                      templateId={templateId}
                      envelopeColor={envelopeConfig.envelopeColor}
                      waxSealColor={envelopeConfig.waxSealColor}
                      onStageChange={handleStageChange}
                    />

                    {/* Publish & Share Action Bar when Sealed */}
                    <AnimatePresence>
                      {canShowPublishCta && (
                        <motion.div
                          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                          transition={{ duration: prefersReducedMotion ? 0.01 : 0.28 }}
                          className="mt-5 mx-auto max-w-md rounded-2xl border border-[#C9A86A]/55 bg-[#FFFDF7]/90 px-4 py-3.5 text-center shadow-sm"
                        >
                          <p className="font-lora text-xs text-[#6E5C3E] mb-2.5">
                            {isAlreadyPublished
                              ? 'This keepsake is currently published with a private recipient link.'
                              : 'Ready to send? Publish to create a private recipient link & QR code.'}
                          </p>
                          <button
                            type="button"
                            onClick={handlePublishTrigger}
                            className="btn-forest-primary inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 font-label text-xs sm:text-sm font-bold tracking-wide"
                          >
                            {isAlreadyPublished ? (
                              <>
                                <QrCode className="h-4 w-4" aria-hidden="true" />
                                <span>View Share Link &amp; QR</span>
                              </>
                            ) : (
                              <>
                                <Globe className="h-4 w-4" aria-hidden="true" />
                                <span>Publish &amp; Share</span>
                              </>
                            )}
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                ) : (
                  publishState && (
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={() => setShowPublishPanel(false)}
                        disabled={publishState.isBusy}
                        className="inline-flex items-center gap-1.5 font-label text-xs font-bold text-[#76242B] hover:underline"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Back to Sealed Envelope</span>
                      </button>

                      <ShareLetterPanel
                        letterTitle={letterTitle}
                        recipientName={recipientName}
                        isPublished={Boolean(
                          publishState.isPublished && publishState.shareToken
                        )}
                        shareToken={publishState.shareToken}
                        publishedAt={publishState.publishedAt}
                        isBusy={publishState.isBusy}
                        errorMessage={publishState.errorMessage}
                        onConfirmPublish={publishState.onConfirmPublish}
                        onConfirmUnpublish={publishState.onConfirmUnpublish}
                        onCancel={() => setShowPublishPanel(false)}
                      />
                    </div>
                  )
                )}
              </div>

              {/* Modal Footer */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#C9A86A]/35">
                <div className="min-w-0">
                  <p className="font-label text-[10px] font-bold uppercase tracking-[0.18em] text-[#8F7648]">
                    Addressed to
                  </p>
                  <p
                    id="modal-recipient"
                    className="font-script text-2xl sm:text-[26px] text-[#76242B] leading-tight truncate"
                  >
                    {recipientName.trim() || 'Dear Friend'}
                  </p>
                </div>

                <button
                  type="button"
                  id="btn-back-edit"
                  onClick={onClose}
                  className="btn-forest-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-xs sm:text-sm font-bold tracking-wide focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to Letter</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default EnvelopeModal;
