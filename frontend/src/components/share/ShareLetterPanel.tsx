import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  Lock,
  MessageCircle,
  QrCode,
  Send,
  Share2,
  ShieldAlert,
} from 'lucide-react';
import * as React from 'react';
import { useReducedMotion } from '../../hooks/useMedia';
import {
  buildPublicLetterUrl,
  buildWhatsAppShareUrl,
  copyTextToClipboard,
} from '../../lib/shareLinks';
import QrCodeCard from './QrCodeCard';

export interface ShareLetterPanelProps {
  letterTitle: string;
  recipientName: string;
  isPublished: boolean;
  shareToken: string | null;
  publishedAt: string | null;
  isBusy?: boolean;
  errorMessage?: string | null;
  initialView?: 'confirm-publish' | 'shared';
  onConfirmPublish: () => void | Promise<void>;
  onConfirmUnpublish?: () => void | Promise<void>;
  onCancel?: () => void;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const ShareLetterPanel: React.FC<ShareLetterPanelProps> = ({
  letterTitle,
  recipientName,
  isPublished,
  shareToken,
  publishedAt,
  isBusy = false,
  errorMessage = null,
  initialView,
  onConfirmPublish,
  onConfirmUnpublish,
  onCancel,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [confirmingUnpublish, setConfirmingUnpublish] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [showQr, setShowQr] = React.useState(true);
  const copyTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    if (!isPublished) {
      setConfirmingUnpublish(false);
    }
  }, [isPublished]);

  const shareUrl = React.useMemo(
    () => (shareToken ? buildPublicLetterUrl(shareToken) : ''),
    [shareToken]
  );

  const whatsAppUrl = React.useMemo(
    () => (shareUrl ? buildWhatsAppShareUrl(shareUrl, recipientName, letterTitle) : ''),
    [shareUrl, recipientName, letterTitle]
  );

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopy = async () => {
    if (!shareUrl) return;
    const ok = await copyTextToClipboard(shareUrl);
    if (ok) {
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleNativeShare = async () => {
    if (!shareUrl || !canNativeShare) return;
    try {
      await navigator.share({
        title: letterTitle || 'Aesthetic Letters Keepsake',
        text: recipientName
          ? `A handwritten digital keepsake for ${recipientName}.`
          : 'A handwritten digital keepsake waiting to be unsealed.',
        url: shareUrl,
      });
    } catch {
      // User canceled native share sheet
    }
  };

  const effectiveMode =
    initialView === 'confirm-publish' || !isPublished || !shareToken
      ? 'confirm-publish'
      : 'shared';

  return (
    <div className="w-full">
      {effectiveMode === 'confirm-publish' ? (
        <motion.div
          key="confirm-publish"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.25, ease: EASE_OUT }}
          className="rounded-2xl border border-[#C9A86A]/65 bg-[#FFFDF7] p-5 sm:p-6 shadow-sm text-center"
        >
            <div className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#C9A86A]/65 bg-[#F5E9D5] text-[#76242B]">
              <Globe className="h-5 w-5" aria-hidden="true" />
            </div>

            <h3 className="font-headline italic text-2xl font-semibold text-[#3C3325]">
              Ready to Publish &amp; Share?
            </h3>
            <p className="mx-auto mt-2 max-w-md font-lora text-sm leading-relaxed text-[#6E5C3E]">
              Publishing seals this keepsake and creates a unique, private link so{' '}
              <strong className="font-semibold text-[#3C3325]">
                {recipientName.trim() || 'your recipient'}
              </strong>{' '}
              can open the envelope and read it without signing in. Your other drafts stay completely
              private, and you can revoke the link anytime from My Letters.
            </p>

            {errorMessage && (
              <p
                role="alert"
                className="mt-3 rounded-lg border border-[#76242B]/30 bg-[#FDF1F2] px-3 py-2 font-label text-xs font-semibold text-[#76242B]"
              >
                {errorMessage}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={isBusy}
                  className="rounded-full border border-[#C9A86A]/65 bg-[#F5E9D5] px-5 py-2 font-label text-xs font-bold text-[#3C3325] hover:bg-[#FFF6D0] disabled:opacity-50 transition-colors"
                >
                  Cancel
                </button>
              )}

              <button
                type="button"
                onClick={() => void onConfirmPublish()}
                disabled={isBusy}
                className="btn-forest-primary inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-label text-xs sm:text-sm font-bold tracking-wide disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBusy ? 'Publishing Keepsake...' : 'Confirm & Publish'}</span>
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="shared-ready"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.3, ease: EASE_OUT }}
            className="rounded-2xl border border-[#C9A86A]/70 bg-[#FFFDF7] p-4 sm:p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C9A86A]/35 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#D8E3D1] text-[#2D5A27]">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-headline italic text-xl font-semibold text-[#3C3325]">
                    Published &amp; Ready to Share
                  </h3>
                  {publishedAt && (
                    <p className="font-label text-[11px] text-[#7B6947]">
                      Live since{' '}
                      {new Date(publishedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  )}
                </div>
              </div>

              <span className="rounded-full border border-[#657451]/45 bg-[#D8E3D1] px-2.5 py-0.5 font-label text-[10px] font-bold tracking-[0.12em] text-[#2D5A27]">
                PUBLISHED
              </span>
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="mt-3 rounded-lg border border-[#76242B]/30 bg-[#FDF1F2] px-3 py-2 font-label text-xs font-semibold text-[#76242B]"
              >
                {errorMessage}
              </p>
            )}

            <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              {/* Left: Share URL + Copy + Channels */}
              <div className={showQr ? 'md:col-span-7 space-y-3' : 'md:col-span-12 space-y-3'}>
                <div>
                  <label
                    htmlFor="shareable-letter-url"
                    className="block font-label text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#8F7648] mb-1.5"
                  >
                    Private Recipient Link
                  </label>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <input
                      id="shareable-letter-url"
                      type="text"
                      readOnly
                      value={shareUrl}
                      onFocus={(e) => e.currentTarget.select()}
                      className="min-w-0 flex-1 rounded-xl border border-[#C9A86A]/65 bg-[#FAF2E1] px-3 py-2 font-label text-xs text-[#3C3325] focus:border-[#2D5A27] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => void handleCopy()}
                      className="btn-forest-primary inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2 font-label text-xs font-bold"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy Link</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Action Pills: WhatsApp, Native Share, QR Toggle, Open Link */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <a
                    href={whatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#2D5A27]/35 bg-[#EEF4E8] px-3.5 py-1.5 font-label text-xs font-bold text-[#2D5A27] hover:bg-[#D8E3D1] transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>

                  {canNativeShare && (
                    <button
                      type="button"
                      onClick={() => void handleNativeShare()}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A86A]/65 bg-[#F5E9D5] px-3.5 py-1.5 font-label text-xs font-bold text-[#3C3325] hover:bg-[#FFF6D0] transition-colors"
                    >
                      <Share2 className="h-3.5 w-3.5 text-[#76242B]" aria-hidden="true" />
                      <span>Device Share</span>
                    </button>
                  )}

                  <button
                    type="button"
                    aria-pressed={showQr}
                    onClick={() => setShowQr((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A86A]/65 bg-[#FFFDF5] px-3.5 py-1.5 font-label text-xs font-bold text-[#6E5C3E] hover:bg-[#F5E9D5] transition-colors"
                  >
                    <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{showQr ? 'Hide QR' : 'Show QR'}</span>
                  </button>

                  <a
                    href={`/v/${encodeURIComponent(shareToken!)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#76242B]/30 bg-[#FDF1F2] px-3.5 py-1.5 font-label text-xs font-bold text-[#76242B] hover:bg-[#FBE2E5] transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open Keepsake</span>
                  </a>
                </div>
              </div>

              {/* Right: Scannable QR Code */}
              {showQr && (
                <div className="md:col-span-5 flex justify-center">
                  <QrCodeCard url={shareUrl} label="Scan to open" size={148} />
                </div>
              )}
            </div>

            {/* Unpublish / Revoke Access Section */}
            {onConfirmUnpublish && (
              <div className="mt-5 border-t border-[#C9A86A]/35 pt-4">
                {!confirmingUnpublish ? (
                  <motion.div
                    key="revoke-idle"
                    initial={prefersReducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-wrap items-center justify-between gap-3"
                  >
                    <span className="font-lora text-xs italic text-[#7B6947]">
                      Want to make this letter private again?
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmingUnpublish(true)}
                      disabled={isBusy}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#76242B]/40 bg-[#FFFDF5] px-3.5 py-1.5 font-label text-xs font-bold text-[#76242B] hover:bg-[#FDF1F2] transition-colors"
                    >
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Unpublish &amp; Revoke Link</span>
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="revoke-confirm"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl border border-[#76242B]/35 bg-[#FDF1F2] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <ShieldAlert
                        className="h-4 w-4 text-[#76242B] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <p className="font-lora text-xs text-[#5E1A20]">
                        Revoking access immediately disables this URL and QR code for recipients.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmingUnpublish(false)}
                        disabled={isBusy}
                        className="rounded-full border border-[#C9A86A]/65 bg-[#FFFDF5] px-3 py-1 font-label text-xs font-bold text-[#3C3325]"
                      >
                        Keep Live
                      </button>
                      <button
                        type="button"
                        onClick={() => void onConfirmUnpublish()}
                        disabled={isBusy}
                        className="rounded-full bg-[#76242B] px-3.5 py-1 font-label text-xs font-bold text-[#FFF6D0] hover:bg-[#5E1920] disabled:opacity-50"
                      >
                        {isBusy ? 'Revoking...' : 'Confirm Revoke'}
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            )}
          </motion.div>
        )}
    </div>
  );
};

export default ShareLetterPanel;
