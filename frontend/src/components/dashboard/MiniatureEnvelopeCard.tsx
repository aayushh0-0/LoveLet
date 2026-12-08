import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  Check,
  Copy,
  Eye,
  Globe,
  Link2,
  Lock,
  MoreVertical,
  PenLine,
  QrCode,
  Trash2,
} from 'lucide-react';
import * as React from 'react';
import type { CloudLetterSummary } from '@letters/shared';
import { useReducedMotion } from '../../hooks/useMedia';
import {
  buildPublicLetterUrl,
  copyTextToClipboard,
  resolveLetterDisplayStatus,
} from '../../lib/shareLinks';

export type EnvelopeVisualTheme = 'birthday' | 'apology' | 'romantic' | 'friendship';

interface EnvelopeThemePalette {
  body: string;
  flapLeft: string;
  flapRight: string;
  flapBottom: string;
  flapTop: string;
  filigree: string;
  sealBg: string;
  sealBorder: string;
  cornerBotanical: boolean;
  motif: 'rose' | 'sage' | 'heart' | 'leaf';
}

const ENVELOPE_PALETTES: Record<EnvelopeVisualTheme, EnvelopeThemePalette> = {
  birthday: {
    body: '#76242B',
    flapLeft: '#6A1C23',
    flapRight: '#5F171E',
    flapBottom: '#7F2830',
    flapTop: '#53131A',
    filigree: '#C9A86A',
    sealBg: '#7E242C',
    sealBorder: '#4A1018',
    cornerBotanical: false,
    motif: 'rose',
  },
  apology: {
    body: '#EDE0C8',
    flapLeft: '#E6D6B9',
    flapRight: '#DFCEAE',
    flapBottom: '#F2E7D2',
    flapTop: '#D8C49F',
    filigree: '#657451',
    sealBg: '#2D5A27',
    sealBorder: '#1F421C',
    cornerBotanical: true,
    motif: 'sage',
  },
  romantic: {
    body: '#76242B',
    flapLeft: '#6C1E25',
    flapRight: '#5D171E',
    flapBottom: '#822932',
    flapTop: '#4F1117',
    filigree: '#D98B91',
    sealBg: '#76242B',
    sealBorder: '#4A1018',
    cornerBotanical: false,
    motif: 'heart',
  },
  friendship: {
    body: '#EDE0C8',
    flapLeft: '#E6D6B9',
    flapRight: '#DFCEAE',
    flapBottom: '#F2E7D2',
    flapTop: '#D8C49F',
    filigree: '#2D5A27',
    sealBg: '#2D5A27',
    sealBorder: '#1F421C',
    cornerBotanical: true,
    motif: 'leaf',
  },
};

export function resolveEnvelopeTheme(letter: CloudLetterSummary): EnvelopeVisualTheme {
  const titleLower = letter.title.toLowerCase();
  if (
    titleLower.includes('love') ||
    titleLower.includes('romance') ||
    titleLower.includes('valentine') ||
    titleLower.includes('heart') ||
    titleLower.includes('forever')
  ) {
    return letter.templateType === 'apology' ? 'friendship' : 'romantic';
  }
  if (
    titleLower.includes('friend') ||
    titleLower.includes('dear') ||
    titleLower.includes('note')
  ) {
    return letter.templateType === 'apology' ? 'friendship' : 'birthday';
  }
  return letter.templateType === 'apology' ? 'apology' : 'birthday';
}

function formatUpdatedDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString([], {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

const MotifIllustration: React.FC<{ motif: EnvelopeThemePalette['motif'] }> = ({ motif }) => {
  if (motif === 'heart') {
    return (
      <svg viewBox="0 0 32 22" className="w-7 h-5 mx-auto mt-1 text-[#76242B]" fill="none" aria-hidden="true">
        <path
          d="M16 19 C16 19 6 12.5 6 6.8 C6 4 8.2 2 10.8 2 C12.8 2 14.6 3.2 16 5 C17.4 3.2 19.2 2 21.2 2 C23.8 2 26 4 26 6.8 C26 12.5 16 19 16 19 Z"
          stroke="currentColor"
          strokeWidth="1.35"
          fill="#D98B91"
          fillOpacity="0.28"
        />
      </svg>
    );
  }
  if (motif === 'sage' || motif === 'leaf') {
    return (
      <svg viewBox="0 0 40 20" className="w-9 h-5 mx-auto mt-1 text-[#2D5A27]/80" fill="none" aria-hidden="true">
        <path d="M20 18 V5 M14 17 L10 9 M26 17 L30 9" stroke="#657451" strokeWidth="1" />
        <ellipse cx="20" cy="6" rx="2.5" ry="3.5" fill="#9BB58F" fillOpacity="0.7" />
        <ellipse cx="10" cy="9" rx="2.2" ry="3" transform="rotate(-25 10 9)" fill="#657451" fillOpacity="0.6" />
        <ellipse cx="30" cy="9" rx="2.2" ry="3" transform="rotate(25 30 9)" fill="#657451" fillOpacity="0.6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 20" className="w-8 h-5 mx-auto mt-1 text-[#76242B]/80" fill="none" aria-hidden="true">
      <path d="M18 17 V6" stroke="#657451" strokeWidth="1.1" />
      <circle cx="18" cy="5.5" r="2.6" fill="#D98B91" stroke="#76242B" strokeWidth="0.9" />
      <ellipse cx="14" cy="11" rx="3" ry="1.4" transform="rotate(-25 14 11)" fill="#657451" fillOpacity="0.6" />
      <ellipse cx="22" cy="11" rx="3" ry="1.4" transform="rotate(25 22 11)" fill="#657451" fillOpacity="0.6" />
    </svg>
  );
};

const SealGlyph: React.FC<{ motif: EnvelopeThemePalette['motif']; className?: string }> = ({
  motif,
  className = 'w-4 h-4',
}) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    {motif === 'heart' ? (
      <path
        d="M12 18 C12 18 6 13.5 6 9.5 C6 7.5 7.5 6 9.3 6 C10.6 6 11.5 6.8 12 7.8 C12.5 6.8 13.4 6 14.7 6 C16.5 6 18 7.5 18 9.5 C18 13.5 12 18 12 18 Z"
        stroke="#E7C98A"
        strokeWidth="1.3"
        fill="#E7C98A"
        fillOpacity="0.2"
      />
    ) : motif === 'sage' || motif === 'leaf' ? (
      <path
        d="M7 17 C10 12 14 8 18 6 C16 11 12 15 7 17 Z"
        stroke="#E7C98A"
        strokeWidth="1.3"
        fill="#E7C98A"
        fillOpacity="0.25"
      />
    ) : (
      <>
        <circle cx="12" cy="12" r="3.2" stroke="#E7C98A" strokeWidth="1.2" />
        <circle cx="12" cy="7.5" r="1.3" fill="#E7C98A" />
        <circle cx="12" cy="16.5" r="1.3" fill="#E7C98A" />
        <circle cx="7.5" cy="12" r="1.3" fill="#E7C98A" />
        <circle cx="16.5" cy="12" r="1.3" fill="#E7C98A" />
      </>
    )}
  </svg>
);

export interface MiniatureEnvelopeCardProps {
  letter: CloudLetterSummary;
  viewMode: 'grid' | 'list';
  index: number;
  isOpening: boolean;
  isDuplicating: boolean;
  isMenuOpen: boolean;
  onToggleMenu: (id: string) => void;
  onCloseMenu: () => void;
  onOpenPreview: (letter: CloudLetterSummary) => void;
  onEdit: (letter: CloudLetterSummary) => void;
  onDuplicate: (letter: CloudLetterSummary) => void;
  onOpenShare?: (letter: CloudLetterSummary) => void;
  onRequestDelete: (letter: CloudLetterSummary) => void;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const MiniatureEnvelopeCard: React.FC<MiniatureEnvelopeCardProps> = React.memo(
  ({
    letter,
    viewMode,
    index,
    isOpening,
    isDuplicating,
    isMenuOpen,
    onToggleMenu,
    onCloseMenu,
    onOpenPreview,
    onEdit,
    onDuplicate,
    onOpenShare,
    onRequestDelete,
  }) => {
    const prefersReducedMotion = useReducedMotion();
    const menuContainerRef = React.useRef<HTMLDivElement | null>(null);
    const copyTimerRef = React.useRef<number | null>(null);
    const [copiedQuick, setCopiedQuick] = React.useState(false);
    const uid = React.useId().replace(/:/g, '-');

    const themeKey = resolveEnvelopeTheme(letter);
    const palette = ENVELOPE_PALETTES[themeKey];
    const displayTitle = letter.title.trim() || 'Untitled Keepsake';
    const displayStatus = resolveLetterDisplayStatus(letter);
    const isPublished = displayStatus === 'published';
    const shareUrl = letter.shareToken ? buildPublicLetterUrl(letter.shareToken) : '';

    React.useEffect(() => {
      return () => {
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
      };
    }, []);

    const handleQuickCopy = async (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!shareUrl) return;
      const ok = await copyTextToClipboard(shareUrl);
      if (ok) {
        setCopiedQuick(true);
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => setCopiedQuick(false), 2000);
      }
    };

    React.useEffect(() => {
      if (!isMenuOpen) return undefined;

      const handlePointerDown = (event: MouseEvent) => {
        if (
          menuContainerRef.current &&
          !menuContainerRef.current.contains(event.target as Node)
        ) {
          onCloseMenu();
        }
      };

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onCloseMenu();
        }
      };

      document.addEventListener('mousedown', handlePointerDown);
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('mousedown', handlePointerDown);
        window.removeEventListener('keydown', handleKeyDown);
      };
    }, [isMenuOpen, onCloseMenu]);

    const statusBadgeClasses =
      displayStatus === 'published'
        ? 'bg-[#D8E3D1] text-[#2D5A27] border-[#657451]/45'
        : displayStatus === 'unpublished'
          ? 'bg-[#FBEAEC] text-[#76242B] border-[#76242B]/30'
          : 'bg-[#FFF3D6] text-[#5C4328] border-[#C9A86A]/70';
    const statusLabel =
      displayStatus === 'published'
        ? 'PUBLISHED'
        : displayStatus === 'unpublished'
          ? 'UNPUBLISHED'
          : 'DRAFT';

    const actionMenu = (
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 4 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.16, ease: EASE_OUT }}
            role="menu"
            aria-label={`Actions for ${displayTitle}`}
            className="absolute right-0 bottom-8 z-50 w-48 rounded-xl border border-[#C9A86A] bg-[#FFFDF8] py-1.5 shadow-xl text-left origin-bottom-right"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onCloseMenu();
                onEdit(letter);
              }}
              className="w-full px-3.5 py-2 font-label text-[12px] font-semibold text-[#3C3325] hover:bg-[#F5E9D5] flex items-center gap-2 transition-colors"
            >
              <PenLine className="h-3.5 w-3.5 text-[#2D5A27]" aria-hidden="true" />
              <span>Open &amp; Edit</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onCloseMenu();
                onOpenPreview(letter);
              }}
              className="w-full px-3.5 py-2 font-label text-[12px] font-semibold text-[#3C3325] hover:bg-[#F5E9D5] flex items-center gap-2 transition-colors"
            >
              <Eye className="h-3.5 w-3.5 text-[#76242B]" aria-hidden="true" />
              <span>Preview</span>
            </button>
            {onOpenShare && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onCloseMenu();
                  onOpenShare(letter);
                }}
                className="w-full px-3.5 py-2 font-label text-[12px] font-semibold text-[#3C3325] hover:bg-[#F5E9D5] flex items-center gap-2 transition-colors"
              >
                {isPublished ? (
                  <>
                    <QrCode className="h-3.5 w-3.5 text-[#2D5A27]" aria-hidden="true" />
                    <span>Share &amp; QR Code</span>
                  </>
                ) : (
                  <>
                    <Globe className="h-3.5 w-3.5 text-[#2D5A27]" aria-hidden="true" />
                    <span>Publish &amp; Share</span>
                  </>
                )}
              </button>
            )}
            {isPublished && onOpenShare && (
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onCloseMenu();
                  onOpenShare(letter);
                }}
                className="w-full px-3.5 py-2 font-label text-[12px] font-semibold text-[#76242B] hover:bg-[#F5E9D5] flex items-center gap-2 transition-colors"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unpublish / Revoke</span>
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              disabled={isDuplicating}
              onClick={() => {
                onCloseMenu();
                onDuplicate(letter);
              }}
              className="w-full px-3.5 py-2 font-label text-[12px] font-semibold text-[#3C3325] hover:bg-[#F5E9D5] disabled:opacity-50 flex items-center gap-2 transition-colors"
            >
              <Copy className="h-3.5 w-3.5 text-[#8F733A]" aria-hidden="true" />
              <span>{isDuplicating ? 'Duplicating...' : 'Duplicate'}</span>
            </button>
            <div className="my-1 h-px bg-[#C9A86A]/35" />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onCloseMenu();
                onRequestDelete(letter);
              }}
              className="w-full px-3.5 py-2 font-label text-[12px] font-semibold text-[#76242B] hover:bg-[#76242B]/10 flex items-center gap-2 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    );

    if (viewMode === 'list') {
      return (
        <motion.article
          layout={!prefersReducedMotion}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{
            duration: prefersReducedMotion ? 0.01 : 0.28,
            delay: prefersReducedMotion ? 0 : Math.min(index * 0.04, 0.24),
            ease: EASE_OUT,
          }}
          className="envelope-card group relative flex items-center justify-between gap-2.5 sm:gap-4 rounded-xl border border-[#C9A86A]/65 bg-[#FBF2E1]/90 px-3 sm:px-5 py-3 sm:py-3.5 shadow-sm hover:shadow-md transition-shadow"
        >
          <button
            type="button"
            onClick={() => onOpenPreview(letter)}
            className="flex items-center gap-2.5 sm:gap-4 text-left flex-1 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B] rounded-lg"
          >
            {/* Compact Miniature Envelope Thumbnail in List View */}
            <div className="relative w-14 h-11 sm:w-20 sm:h-14 shrink-0">
              <div
                className={`mx-auto w-[82%] h-3.5 sm:h-5 rounded-t-[3px] border border-[#C9A86A]/70 bg-[#FDF7E8] transition-transform duration-200 ${
                  isOpening ? '-translate-y-2' : 'group-hover:-translate-y-1'
                }`}
              />
              <div
                className="relative -mt-1.5 sm:-mt-2 w-full h-9 sm:h-11 rounded-[4px] border border-[#C9A86A]/65 overflow-hidden shadow-sm flex items-center justify-center"
                style={{ backgroundColor: palette.body }}
              >
                <svg viewBox="0 0 80 44" className="absolute inset-0 w-full h-full" preserveAspectRatio="none" aria-hidden="true">
                  <polygon points="0,0 40,22 0,44" fill={palette.flapLeft} />
                  <polygon points="80,0 40,22 80,44" fill={palette.flapRight} />
                  <polygon points="0,44 40,18 80,44" fill={palette.flapBottom} stroke="#C9A86A" strokeOpacity="0.35" strokeWidth="0.7" />
                </svg>
                <span
                  className="wax-seal-badge relative z-10 h-6 w-6 rounded-full border border-[#4A1018]/65 flex items-center justify-center"
                  style={{ backgroundColor: palette.sealBg }}
                >
                  <SealGlyph motif={palette.motif} className="w-3 h-3" />
                </span>
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-headline italic text-[19px] sm:text-[21px] font-semibold text-[#3C3325] truncate">
                  {displayTitle}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 font-label text-[9.5px] font-bold tracking-wider ${statusBadgeClasses}`}
                >
                  {statusLabel}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11.5px] font-label text-[#3C3325]/70 mt-0.5">
                {letter.recipientName.trim() && <span>To: {letter.recipientName}</span>}
                <span>Updated {formatUpdatedDate(letter.updatedAt)}</span>
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            {isPublished && shareUrl && (
              <button
                type="button"
                onClick={(e) => void handleQuickCopy(e)}
                aria-label={`Copy share link for ${displayTitle}`}
                className="hidden sm:inline-flex items-center gap-1 rounded-full border border-[#2D5A27]/35 bg-[#EEF4E8] px-3 py-1 font-label text-[11px] font-bold text-[#2D5A27] hover:bg-[#D8E3D1] transition-colors"
              >
                {copiedQuick ? (
                  <>
                    <Check className="h-3 w-3" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            )}
            {isPublished && onOpenShare && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenShare(letter);
                }}
                aria-label={`Share and QR code for ${displayTitle}`}
                className="inline-flex items-center gap-1 rounded-full border border-[#C9A86A]/65 bg-[#FFFDF7] px-2.5 sm:px-3 py-1 font-label text-[11px] font-bold text-[#3C3325] hover:bg-[#F5E9D5] transition-colors"
              >
                <QrCode className="h-3 w-3 text-[#76242B]" aria-hidden="true" />
                <span className="hidden xs:inline sm:inline">Share</span>
              </button>
            )}

            <div ref={menuContainerRef} className="relative shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleMenu(letter.id);
                }}
                aria-label={`Actions for ${displayTitle}`}
                aria-expanded={isMenuOpen}
                aria-haspopup="menu"
                className="h-8 w-8 rounded-full hover:bg-[#EFE1C6] text-[#3C3325]/80 inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B]"
              >
                <MoreVertical className="h-4 w-4" aria-hidden="true" />
              </button>
              {actionMenu}
            </div>
          </div>
        </motion.article>
      );
    }

    return (
      <motion.article
        layout={!prefersReducedMotion}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 10 }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : 0.42,
          delay: prefersReducedMotion ? 0 : Math.min(index * 0.06, 0.36),
          ease: EASE_OUT,
        }}
        className="envelope-card group relative mx-auto flex w-full max-w-[252px] flex-col items-center"
      >
        {/* Miniature Physical Envelope Stage */}
        <button
          type="button"
          onClick={() => onOpenPreview(letter)}
          aria-label={`Open and preview ${displayTitle}`}
          className={`envelope-stage relative flex w-full flex-col items-center pt-4 text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FFF6D0] rounded-lg transition-transform duration-300 ${
            isOpening ? '-translate-y-1.5' : ''
          }`}
        >
          {/* Envelope Upper Back Flap Liner (sits behind the emerging letter) */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative z-0 -mb-[38px] w-full h-[50px] px-[2px]"
          >
            <svg viewBox="0 0 240 50" className="w-full h-full" preserveAspectRatio="none">
              <polygon
                points="2,50 120,6 238,50"
                fill={palette.flapTop}
                stroke="#C9A86A"
                strokeOpacity="0.4"
                strokeWidth="0.9"
              />
            </svg>
          </div>

          {/* Hinged Animated Top Envelope Flap (flips upward during opening preview) */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={{
              rotateX: isOpening ? -160 : 0,
              opacity: isOpening ? 0.95 : 0,
            }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.28, ease: EASE_OUT }}
            style={{ transformOrigin: 'bottom center', perspective: 700 }}
            className="pointer-events-none absolute left-0 right-0 top-[26px] z-[15] h-[52px]"
          >
            <svg viewBox="0 0 240 52" className="w-full h-full" preserveAspectRatio="none">
              <polygon
                points="2,52 120,4 238,52"
                fill={palette.flapTop}
                stroke="#C9A86A"
                strokeOpacity="0.45"
                strokeWidth="0.9"
              />
            </svg>
          </motion.div>

          {/* Emerging Cream Parchment Letter (centered & nestled inside the envelope) */}
          <motion.div
            initial={false}
            animate={{
              y: isOpening ? -18 : 0,
              scale: isOpening ? 1.02 : 1,
            }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.32, ease: EASE_OUT }}
            className="letter-peek relative z-10 mx-auto w-[84%] rounded-t-[6px] border border-[#C9A86A]/80 bg-[#FDF7E8] px-3.5 pt-5 pb-12 text-center shadow-[0_-3px_12px_rgba(60,40,24,0.1)]"
          >
            {/* Status Badge neatly pinned at upper-right of the letter paper */}
            <span
              className={`absolute -top-2.5 right-2.5 z-30 rounded-full border px-2.5 py-0.5 font-label text-[9.5px] font-bold tracking-[0.12em] shadow-sm ${statusBadgeClasses}`}
            >
              {statusLabel}
            </span>

            <div
              className="pointer-events-none absolute inset-[4px] border border-[#C9A86A]/35 rounded-t-[4px]"
              aria-hidden="true"
            />
            <h3 className="font-headline italic text-[17px] sm:text-[18px] leading-tight font-semibold text-[#3C3325] mt-1 line-clamp-2 min-h-[2.35rem] flex items-center justify-center">
              {displayTitle}
            </h3>
            {letter.recipientName.trim() ? (
              <p className="font-script text-[13.5px] text-[#76242B]/85 truncate mt-0.5 min-h-[1.25rem]">
                For {letter.recipientName}
              </p>
            ) : (
              <div className="min-h-[1.25rem] flex items-center justify-center">
                <MotifIllustration motif={palette.motif} />
              </div>
            )}
          </motion.div>

          {/* Realistic Layered Vintage Envelope Front Pocket (directly overlaps lower letter) */}
          <div className="relative z-20 -mt-[46px] w-full h-[112px]">
            <svg
              viewBox="0 0 240 112"
              className="w-full h-full overflow-visible"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <filter id={`env-fold-${uid}`} x="-10%" y="-20%" width="120%" height="140%">
                  <feDropShadow
                    dx="0"
                    dy="-2"
                    stdDeviation="2.5"
                    floodColor="#220A0D"
                    floodOpacity="0.34"
                  />
                </filter>
              </defs>

              {/* Inner V-pocket mouth so the letter visibly sits inside the envelope */}
              <polygon
                points="0,8 120,56 240,8 240,112 0,112"
                fill={palette.body}
              />
              <polygon
                points="0,8 120,56 240,8 240,20 120,66 0,20"
                fill={palette.flapTop}
                fillOpacity="0.45"
              />
              {/* Side Flaps */}
              <polygon
                points="0,8 120,62 0,112"
                fill={palette.flapLeft}
                stroke="#C9A86A"
                strokeOpacity="0.32"
                strokeWidth="0.85"
              />
              <polygon
                points="240,8 120,62 240,112"
                fill={palette.flapRight}
                stroke="#C9A86A"
                strokeOpacity="0.32"
                strokeWidth="0.85"
              />
              {/* Bottom Overlapping Flap */}
              <polygon
                points="0,112 120,44 240,112"
                fill={palette.flapBottom}
                filter={`url(#env-fold-${uid})`}
                stroke="#C9A86A"
                strokeOpacity="0.4"
                strokeWidth="0.95"
              />

              {palette.cornerBotanical ? (
                <g
                  stroke="#657451"
                  strokeOpacity="0.7"
                  fill="#9BB58F"
                  fillOpacity="0.45"
                  strokeWidth="0.8"
                >
                  <path d="M10 104 C18 92 26 84 34 78" fill="none" />
                  <ellipse cx="18" cy="91" rx="4" ry="1.8" transform="rotate(-35 18 91)" />
                  <ellipse cx="26" cy="85" rx="3.8" ry="1.6" transform="rotate(-25 26 85)" />
                  <path d="M230 104 C222 92 214 84 206 78" fill="none" />
                  <ellipse cx="222" cy="91" rx="4" ry="1.8" transform="rotate(35 222 91)" />
                  <ellipse cx="214" cy="85" rx="3.8" ry="1.6" transform="rotate(25 214 85)" />
                </g>
              ) : (
                <g stroke={palette.filigree} strokeOpacity="0.65" fill="none" strokeWidth="0.9">
                  <path d="M10 104 L10 88 M10 104 L26 104 M14 100 C14 94 18 90 24 90" />
                  <path d="M230 104 L230 88 M230 104 L214 104 M226 100 C226 94 222 90 216 90" />
                </g>
              )}
            </svg>

            {/* Centered Embossed Wax Seal pinned at flap intersection */}
            <div className="pointer-events-none absolute left-1/2 top-[52px] z-30 -translate-x-1/2 -translate-y-1/2">
              <div
                className={`wax-seal-badge shimmer-sweep-overlay relative h-9 w-9 rounded-full border-2 flex items-center justify-center transition-transform duration-200 ${
                  isOpening ? 'scale-90' : ''
                }`}
                style={{
                  backgroundColor: palette.sealBg,
                  borderColor: palette.sealBorder,
                }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[3px] rounded-full border border-[#E7C98A]/55"
                />
                <SealGlyph motif={palette.motif} />
              </div>
            </div>
          </div>

          {/* Grounding Desk Shadow beneath Envelope */}
          <div
            aria-hidden="true"
            className="pointer-events-none -mt-1 h-2 w-[82%] rounded-full bg-[#3C3325]/15 blur-[3px]"
          />
        </button>

        {/* Compact Metadata Strip Neatly Below the Envelope */}
        <div className="relative mt-2.5 flex w-full items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5 text-[#3C3325]/75 min-w-0">
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="font-label text-[11px] tabular-nums truncate">
              Updated {formatUpdatedDate(letter.updatedAt)}
            </span>
          </div>

          <div ref={menuContainerRef} className="relative shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleMenu(letter.id);
              }}
              aria-label={`Actions for ${displayTitle}`}
              aria-expanded={isMenuOpen}
              aria-haspopup="menu"
              className="h-7 w-7 rounded-full hover:bg-[#EFE1C6] text-[#3C3325]/80 inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B]"
            >
              <MoreVertical className="h-4 w-4" aria-hidden="true" />
            </button>
            {actionMenu}
          </div>
        </div>

        {/* Published Share Link & QR Strip directly on card */}
        {isPublished && (
          <div className="mt-2 flex w-full items-center justify-between gap-1.5 rounded-xl border border-[#C9A86A]/55 bg-[#FFFDF7]/90 px-2.5 py-1.5 shadow-sm">
            <span className="inline-flex items-center gap-1 min-w-0 font-label text-[10.5px] font-semibold text-[#6E5C3E]">
              <Link2 className="h-3 w-3 shrink-0 text-[#2D5A27]" aria-hidden="true" />
              <span className="truncate">
                {letter.shareToken ? `/v/${letter.shareToken.slice(0, 8)}...` : 'Published link'}
              </span>
            </span>

            <div className="flex items-center gap-1 shrink-0">
              {shareUrl && (
                <button
                  type="button"
                  onClick={(e) => void handleQuickCopy(e)}
                  aria-label={`Copy share link for ${displayTitle}`}
                  className="inline-flex items-center gap-1 rounded-full bg-[#2D5A27] px-2.5 py-0.5 font-label text-[10px] font-bold text-[#FFF6D0] hover:bg-[#23471E] transition-colors"
                >
                  {copiedQuick ? (
                    <>
                      <Check className="h-2.5 w-2.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-2.5 w-2.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}
              {onOpenShare && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenShare(letter);
                  }}
                  aria-label={`Share and QR code for ${displayTitle}`}
                  className="inline-flex items-center gap-1 rounded-full border border-[#C9A86A]/65 bg-[#F5E9D5] px-2 py-0.5 font-label text-[10px] font-bold text-[#3C3325] hover:bg-[#FFF6D0] transition-colors"
                >
                  <QrCode className="h-2.5 w-2.5 text-[#76242B]" aria-hidden="true" />
                  <span>QR</span>
                </button>
              )}
            </div>
          </div>
        )}
      </motion.article>
    );
  }
);

MiniatureEnvelopeCard.displayName = 'MiniatureEnvelopeCard';

export default MiniatureEnvelopeCard;
