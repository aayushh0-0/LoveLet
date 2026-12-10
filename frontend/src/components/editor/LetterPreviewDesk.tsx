import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CloudUpload,
  Eye,
  Link2,
  List,
  Maximize2,
  Minimize2,
  Plus,
  Quote,
  Redo2,
  Save,
  Undo2,
  X,
} from 'lucide-react';
import type {
  ElementLayerPosition,
  EnvironmentalEffect,
  FontFamilyToken,
  LetterElementStyle,
  LetterPage,
  TemplateId,
} from '@letters/shared';
import type { CloudSaveStatus } from '../../stores/editor';
import { useReducedMotion } from '../../hooks/useMedia';
import FallingParticles from '../FallingParticles';
import WaxSeal from '../ui/WaxSeal';
import type { EditorDecorToggles } from './ComposePanel';
import ConfirmActionModal from './ConfirmActionModal';
import NewPageRevealOverlay from './NewPageRevealOverlay';
import {
  resolveFontOption,
  resolvePaperLabel,
  resolveStationerySheetUrl,
  toRomanNumeral,
} from './editorOptions';
import { renderFormattedLetterText } from './formatLetterText';
import {
  StickerArtworkLayer,
  StickerSelectionOverlay,
  useStickerInteraction,
} from './StickerCanvasLayer';

const EFFECT_PARTICLE_MAP: Record<Exclude<EnvironmentalEffect, 'none'>, ('maple' | 'blossom')[]> = {
  petals: ['blossom'],
  maple: ['maple'],
  both: ['maple', 'blossom'],
};

const FONT_SIZE_CLASSES: Record<NonNullable<LetterElementStyle['fontSize']>, string> = {
  sm: '!text-[15px] sm:!text-[16px]',
  md: '',
  lg: '!text-[21px] sm:!text-[23px]',
  xl: '!text-[25px] sm:!text-[27px]',
};

const TEXT_ALIGN_CLASSES: Record<NonNullable<LetterElementStyle['textAlign']>, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

const HEADING_OPTIONS: Array<{
  value: NonNullable<LetterElementStyle['fontSize']>;
  label: string;
  shortLabel: string;
}> = [
  { value: 'xl', label: 'H1 Display Heading', shortLabel: 'H1' },
  { value: 'lg', label: 'H2 Warm Subheading', shortLabel: 'H2' },
  { value: 'md', label: 'Normal Letter Text', shortLabel: 'Body' },
  { value: 'sm', label: 'Fine Keepers Script', shortLabel: 'Small' },
];

interface LetterPreviewDeskProps {
  pages: LetterPage[];
  activePage: LetterPage;
  activePageIndex: number;
  templateId: TemplateId;
  title: string;
  recipientName: string;
  activeMessage: string;
  closingSignature: string;
  activeFontFamily: FontFamilyToken;
  activeFontSize?: LetterElementStyle['fontSize'];
  activeTextAlign?: LetterElementStyle['textAlign'];
  activeItalic: boolean;
  activeInkColor: string;
  environmentalEffect: EnvironmentalEffect;
  decorToggles?: EditorDecorToggles;
  isAuthenticated: boolean;
  isDirty: boolean;
  cloudSaveStatus: CloudSaveStatus;
  canUndo: boolean;
  canRedo: boolean;
  canContinueEnvelope: boolean;
  isFullscreenPreview: boolean;
  selectedElementId?: string | null;
  messageInputRef?: React.RefObject<HTMLTextAreaElement>;
  onUndo: () => void;
  onRedo: () => void;
  onFontSizeChange: (size: NonNullable<LetterElementStyle['fontSize']>) => void;
  onToggleItalic: () => void;
  onTextAlignChange: (align: NonNullable<LetterElementStyle['textAlign']>) => void;
  onMessageChange: (text: string) => void;
  onSelectPage: (pageId: string) => void;
  onAddPage: () => void;
  onRemovePage: (pageId: string) => void;
  onSelectElement?: (elementId: string | null) => void;
  onCommitStickerTransform?: (
    elementId: string,
    patch: {
      x?: number;
      y?: number;
      width?: number;
      height?: number;
      rotation?: number;
      containerAspectWH?: number;
    }
  ) => void;
  onDuplicateElement?: (elementId: string, containerAspectWH?: number) => void;
  onDeleteElement?: (elementId: string) => void;
  onToggleLockElement?: (elementId: string) => void;
  onFlipElement?: (elementId: string, axis: 'x' | 'y') => void;
  onSetLayerPosition?: (elementId: string, layerPosition: ElementLayerPosition) => void;
  onResetElementPosition?: (elementId: string, containerAspectWH?: number) => void;
  onReorderLayer?: (
    elementId: string,
    direction: 'forward' | 'backward' | 'front' | 'back'
  ) => void;
  onSaveDraft: () => void;
  onSaveToCloud: () => void;
  onRetryCloudSave: () => void;
  onContinueToEnvelope: () => void;
  onOpenFullPreview: () => void;
  onToggleFullscreen: () => void;
  onFocusTitleInput?: () => void;
  onFocusBodyInput?: () => void;
}

const LetterPreviewDesk: React.FC<LetterPreviewDeskProps> = React.memo(({
  pages,
  activePage,
  activePageIndex,
  templateId,
  title,
  recipientName,
  activeMessage,
  closingSignature,
  activeFontFamily,
  activeFontSize = 'md',
  activeTextAlign = 'left',
  activeItalic,
  activeInkColor,
  environmentalEffect,
  decorToggles = {
    showStamp: true,
    showFloral: true,
    showTornCorner: true,
    showRibbon: true,
    showWaxNote: true,
  },
  isAuthenticated,
  isDirty,
  cloudSaveStatus,
  canUndo,
  canRedo,
  canContinueEnvelope,
  isFullscreenPreview,
  selectedElementId = null,
  messageInputRef,
  onUndo,
  onRedo,
  onFontSizeChange,
  onToggleItalic,
  onTextAlignChange,
  onMessageChange,
  onSelectPage,
  onAddPage,
  onRemovePage,
  onSelectElement,
  onCommitStickerTransform,
  onDuplicateElement,
  onDeleteElement,
  onToggleLockElement,
  onFlipElement,
  onSetLayerPosition,
  onResetElementPosition,
  onReorderLayer,
  onSaveDraft,
  onSaveToCloud,
  onRetryCloudSave,
  onContinueToEnvelope,
  onOpenFullPreview,
  onToggleFullscreen,
  onFocusTitleInput,
  onFocusBodyInput,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [isHeadingOpen, setIsHeadingOpen] = React.useState(false);
  const [isLinkOpen, setIsLinkOpen] = React.useState(false);
  const [linkLabel, setLinkLabel] = React.useState('');
  const [linkUrl, setLinkUrl] = React.useState('');
  const [linkError, setLinkError] = React.useState<string | null>(null);
  const [isAddPageConfirmOpen, setIsAddPageConfirmOpen] = React.useState(false);
  const [revealNonce, setRevealNonce] = React.useState(0);
  const [revealPageId, setRevealPageId] = React.useState<string | null>(null);
  const [isRevealingNewPage, setIsRevealingNewPage] = React.useState(false);

  const headingMenuRef = React.useRef<HTMLDivElement | null>(null);
  const linkPopoverRef = React.useRef<HTMLDivElement | null>(null);
  const letterSheetRef = React.useRef<HTMLElement | null>(null);
  const prevPageCountRef = React.useRef(pages.length);
  const pendingNewPageRevealRef = React.useRef(false);

  React.useEffect(() => {
    const prevCount = prevPageCountRef.current;
    prevPageCountRef.current = pages.length;

    if (pendingNewPageRevealRef.current && pages.length > prevCount) {
      pendingNewPageRevealRef.current = false;
      setRevealPageId(activePage.id);
      setIsRevealingNewPage(true);
      setRevealNonce((prev) => prev + 1);
      window.requestAnimationFrame(() => {
        onFocusBodyInput?.();
      });
    } else if (pages.length <= prevCount) {
      pendingNewPageRevealRef.current = false;
    }
  }, [pages.length, activePage.id, onFocusBodyInput]);

  React.useEffect(() => {
    if (!isRevealingNewPage || revealNonce === 0) return undefined;
    const durationMs = prefersReducedMotion ? 160 : 1850;
    const timer = window.setTimeout(() => {
      setIsRevealingNewPage(false);
      setRevealPageId(null);
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [isRevealingNewPage, revealNonce, prefersReducedMotion]);

  const handleOpenAddPageConfirm = () => {
    if (isRevealingNewPage) return;
    setIsAddPageConfirmOpen(true);
  };

  const handleCancelAddPageConfirm = () => {
    setIsAddPageConfirmOpen(false);
  };

  const handleConfirmAddPage = () => {
    if (isRevealingNewPage) return;
    pendingNewPageRevealRef.current = true;
    setIsAddPageConfirmOpen(false);
    onAddPage();
  };

  const isAnimatingCurrentSheet = isRevealingNewPage && revealPageId === activePage.id;

  const {
    liveOverride,
    startDrag,
    startResize,
    startRotate,
    getContainerAspectWH,
  } = useStickerInteraction({
    readOnly: false,
    sheetRef: letterSheetRef,
    onCommitTransform: onCommitStickerTransform,
  });

  const fontOption = resolveFontOption(activeFontFamily);
  const paperLabel = resolvePaperLabel(activePage.backgroundConfig.color);
  const showBotanicalTrim = activePage.backgroundConfig.botanicalTrim !== false;

  const showStamp = showBotanicalTrim && decorToggles.showStamp;
  const showFloral = showBotanicalTrim && decorToggles.showFloral;
  const showTornCorner = showBotanicalTrim && decorToggles.showTornCorner;
  const showRibbon = showBotanicalTrim && decorToggles.showRibbon !== false;
  const showWaxNote = decorToggles.showWaxNote !== false;

  const todayLabel = React.useMemo(() => {
    try {
      return new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return 'December 9, 2026';
    }
  }, []);

  React.useEffect(() => {
    if (!isHeadingOpen && !isLinkOpen) return undefined;
    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (headingMenuRef.current && !headingMenuRef.current.contains(target)) {
        setIsHeadingOpen(false);
      }
      if (linkPopoverRef.current && !linkPopoverRef.current.contains(target)) {
        setIsLinkOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isHeadingOpen, isLinkOpen]);

  const restoreTextareaSelection = (
    el: HTMLTextAreaElement | undefined | null,
    selectionStart: number,
    selectionEnd: number
  ) => {
    if (!el) return;
    const apply = () => {
      if (!el.isConnected) return;
      if (document.activeElement !== el) {
        el.focus?.({ preventScroll: true });
      }
      el.setSelectionRange?.(selectionStart, selectionEnd);
    };
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(apply);
    } else {
      apply();
    }
  };

  // Helper to wrap or insert inline markdown around current textarea selection
  const wrapSelection = (marker: string, fallbackWord: string) => {
    const el = messageInputRef?.current;
    if (!el || el.selectionStart === undefined || el.selectionEnd === undefined) {
      const prefix = activeMessage.trim() ? `${activeMessage} ` : '';
      const next = `${prefix}${marker}${fallbackWord}${marker}`;
      onMessageChange(next);
      const startPos = prefix.length + marker.length;
      restoreTextareaSelection(el, startPos, startPos + fallbackWord.length);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = activeMessage.slice(start, end) || fallbackWord;
    const wrapped = `${marker}${selected}${marker}`;
    const next = `${activeMessage.slice(0, start)}${wrapped}${activeMessage.slice(end)}`;
    onMessageChange(next);
    const caretStart = start + marker.length;
    const caretEnd = caretStart + selected.length;
    restoreTextareaSelection(el, caretStart, caretEnd);
  };

  // Toggle line prefix (- bullet or > quote) on current selection line or end of text
  const toggleLinePrefix = (prefix: '- ' | '> ', placeholder: string) => {
    const el = messageInputRef?.current;
    if (!el || el.selectionStart === undefined) {
      const sep = activeMessage.trim() ? `${activeMessage.trimEnd()}\n` : '';
      const next = `${sep}${prefix}${placeholder}`;
      onMessageChange(next);
      const selStart = sep.length + prefix.length;
      restoreTextareaSelection(el, selStart, selStart + placeholder.length);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd ?? start;
    const lineStart = activeMessage.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
    const nextNewline = activeMessage.indexOf('\n', start);
    const lineEnd = nextNewline === -1 ? activeMessage.length : nextNewline;
    const currentLine = activeMessage.slice(lineStart, lineEnd);

    if (currentLine.startsWith(prefix)) {
      const updated = `${activeMessage.slice(0, lineStart)}${currentLine.slice(prefix.length)}${activeMessage.slice(lineEnd)}`;
      onMessageChange(updated);
      const nextStart = start <= lineStart ? lineStart : Math.max(lineStart, start - prefix.length);
      const nextEnd = end <= lineStart ? lineStart : Math.max(lineStart, end - prefix.length);
      restoreTextareaSelection(el, nextStart, nextEnd);
    } else if (!currentLine.trim()) {
      const updated = `${activeMessage.slice(0, lineStart)}${prefix}${placeholder}${activeMessage.slice(lineEnd)}`;
      onMessageChange(updated);
      const selStart = lineStart + prefix.length;
      restoreTextareaSelection(el, selStart, selStart + placeholder.length);
    } else {
      const updated = `${activeMessage.slice(0, lineStart)}${prefix}${currentLine}${activeMessage.slice(lineEnd)}`;
      onMessageChange(updated);
      restoreTextareaSelection(el, start + prefix.length, end + prefix.length);
    }
  };

  const renderedFormattedMessage = React.useMemo(
    () => renderFormattedLetterText(activeMessage),
    [activeMessage]
  );

  const handleCommitRotation = React.useCallback(
    (elementId: string, rotation: number) => {
      onCommitStickerTransform?.(elementId, {
        rotation,
        containerAspectWH: getContainerAspectWH(),
      });
    },
    [onCommitStickerTransform, getContainerAspectWH]
  );

  const handleDuplicateElement = React.useCallback(
    (elementId: string) => {
      onDuplicateElement?.(elementId, getContainerAspectWH());
    },
    [onDuplicateElement, getContainerAspectWH]
  );

  const handleResetElementPosition = React.useCallback(
    (elementId: string) => {
      onResetElementPosition?.(elementId, getContainerAspectWH());
    },
    [onResetElementPosition, getContainerAspectWH]
  );

  const handleSheetPointerDown = React.useCallback(() => {
    onSelectElement?.(null);
  }, [onSelectElement]);

  const handleCycleAlignment = () => {
    const order: Array<NonNullable<LetterElementStyle['textAlign']>> = ['left', 'center', 'right'];
    const currentIdx = order.indexOf(activeTextAlign);
    onTextAlignChange(order[(currentIdx + 1) % order.length]);
  };

  const handleInsertLink = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUrl = linkUrl.trim();
    if (!/^https?:\/\/\S+$/i.test(trimmedUrl)) {
      setLinkError('Enter a valid https:// or http:// URL.');
      return;
    }
    const cleanLabel = (linkLabel.trim() || trimmedUrl).replace(/[\[\]]/g, '');
    const snippet = `[${cleanLabel}](${trimmedUrl})`;
    const next = activeMessage.trim() ? `${activeMessage.trimEnd()} ${snippet}` : snippet;
    onMessageChange(next);
    setLinkError(null);
    setLinkLabel('');
    setLinkUrl('');
    setIsLinkOpen(false);
  };

  const currentHeading =
    HEADING_OPTIONS.find((opt) => opt.value === activeFontSize) ?? HEADING_OPTIONS[2];

  const canGoPrev = activePageIndex > 0;
  const canGoNext = activePageIndex < pages.length - 1;
  const sheetColor = activePage.backgroundConfig.color || '#FFF6D0';
  const sheetImageUrl = resolveStationerySheetUrl(sheetColor);

  const effectiveSaveStatus = !isAuthenticated
    ? isDirty
      ? 'local-unsaved'
      : 'local-saved'
    : cloudSaveStatus === 'idle'
      ? isDirty
        ? 'unsaved'
        : 'saved'
      : cloudSaveStatus;

  const saveStatusText =
    effectiveSaveStatus === 'saving'
      ? 'Saving...'
      : effectiveSaveStatus === 'conflict'
        ? 'Save conflict'
        : effectiveSaveStatus === 'error'
          ? 'Save failed'
          : effectiveSaveStatus === 'unsaved'
            ? 'Unsaved changes'
            : effectiveSaveStatus === 'local-unsaved'
              ? 'Local unsaved'
              : effectiveSaveStatus === 'local-saved'
                ? 'Local draft'
                : 'Auto-saved';

  const isBoldActive = /\*\*[^*]+\*\*/.test(activeMessage);
  const isUnderlineActive = /__[^_]+__/.test(activeMessage);
  const isListActive = /(^|\n)\s*-\s+/.test(activeMessage);
  const isQuoteActive = /(^|\n)\s*>\s+/.test(activeMessage);

  return (
    <section
      aria-label="Letter preview and formatting studio"
      className="flex flex-col gap-3"
    >
      {/* Top Formatting Toolbar */}
      <div className="studio-panel rounded-2xl border border-[#C9A86A]/55 px-3 sm:px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 relative z-20">
        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            id="tb-undo"
            disabled={!canUndo}
            onClick={onUndo}
            aria-label="Undo last edit"
            title="Undo (Cmd/Ctrl+Z)"
            className="btn-vintage-icon h-8 w-8 rounded-lg"
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            id="tb-redo"
            disabled={!canRedo}
            onClick={onRedo}
            aria-label="Redo edit"
            title="Redo (Cmd/Ctrl+Shift+Z)"
            className="btn-vintage-icon h-8 w-8 rounded-lg"
          >
            <Redo2 className="h-4 w-4" aria-hidden="true" />
          </button>

          <span className="h-4 w-px bg-[#C9A86A]/45 mx-0.5" aria-hidden="true" />

          {/* Heading Scale Dropdown */}
          <div ref={headingMenuRef} className="relative">
            <button
              type="button"
              id="tb-heading"
              aria-haspopup="menu"
              aria-expanded={isHeadingOpen}
              aria-label={`Text scale ${currentHeading.shortLabel}`}
              onClick={() => {
                setIsHeadingOpen((prev) => !prev);
                setIsLinkOpen(false);
              }}
              className="btn-vintage-icon h-8 px-2 gap-1 rounded-lg font-label text-[11.5px] font-bold"
            >
              <span>{currentHeading.shortLabel}</span>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {isHeadingOpen && (
              <div
                role="menu"
                className="absolute left-0 top-full mt-1.5 z-40 w-44 rounded-xl border border-[#C9A86A]/80 bg-[#FFFDF8] p-1.5 shadow-lg"
              >
                {HEADING_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onFontSizeChange(opt.value);
                      setIsHeadingOpen(false);
                    }}
                    className={`w-full rounded-lg px-2.5 py-1.5 text-left font-label text-[11.5px] font-semibold transition-colors ${
                      activeFontSize === opt.value
                        ? 'bg-[#7A1C24] text-[#FFF8EE]'
                        : 'text-[#3E2A20] hover:bg-[#F5E9D5]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            aria-label="Bold"
            aria-pressed={isBoldActive}
            title="Bold (**text**)"
            onClick={() => wrapSelection('**', 'cherished')}
            className="btn-vintage-icon h-8 w-8 rounded-lg font-serif-editorial font-bold text-[15px]"
          >
            B
          </button>
          <button
            type="button"
            aria-label="Italic"
            aria-pressed={activeItalic}
            title="Toggle italic script flourish"
            onClick={onToggleItalic}
            className="btn-vintage-icon h-8 w-8 rounded-lg font-serif-editorial italic text-[16px]"
          >
            I
          </button>
          <button
            type="button"
            aria-label="Underline"
            aria-pressed={isUnderlineActive}
            title="Underline (__text__)"
            onClick={() => wrapSelection('__', 'warmly')}
            className="btn-vintage-icon h-8 w-8 rounded-lg font-serif-editorial underline text-[15px]"
          >
            U
          </button>

          <span className="h-4 w-px bg-[#C9A86A]/45 mx-0.5" aria-hidden="true" />

          <button
            type="button"
            aria-label={`Text alignment: ${activeTextAlign}`}
            title={`Alignment (${activeTextAlign}) — click to cycle`}
            onClick={handleCycleAlignment}
            className="btn-vintage-icon h-8 w-8 rounded-lg"
          >
            {activeTextAlign === 'center' ? (
              <AlignCenter className="h-4 w-4" aria-hidden="true" />
            ) : activeTextAlign === 'right' ? (
              <AlignRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <AlignLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            aria-label="Bullet list"
            aria-pressed={isListActive}
            title="Toggle bullet item (- )"
            onClick={() => toggleLinePrefix('- ', 'A cherished memory')}
            className="btn-vintage-icon h-8 w-8 rounded-lg"
          >
            <List className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Quote"
            aria-pressed={isQuoteActive}
            title="Toggle blockquote (> )"
            onClick={() => toggleLinePrefix('> ', 'Words kept close to my heart')}
            className="btn-vintage-icon h-8 w-8 rounded-lg"
          >
            <Quote className="h-4 w-4" aria-hidden="true" />
          </button>

          <div ref={linkPopoverRef} className="relative">
            <button
              type="button"
              aria-label="Insert link"
              aria-expanded={isLinkOpen}
              title="Insert keepsake link"
              onClick={() => {
                setIsLinkOpen((prev) => !prev);
                setIsHeadingOpen(false);
                setLinkError(null);
              }}
              className="btn-vintage-icon h-8 w-8 rounded-lg"
            >
              <Link2 className="h-4 w-4" aria-hidden="true" />
            </button>

            {isLinkOpen && (
              <form
                onSubmit={handleInsertLink}
                className="absolute left-0 top-full mt-1.5 z-40 w-64 rounded-xl border border-[#C9A86A]/85 bg-[#FFFDF8] p-3 shadow-xl flex flex-col gap-2"
              >
                <p className="font-label text-[11px] font-bold text-[#7A1C24]">
                  Insert Keepsake Link
                </p>
                <input
                  type="text"
                  value={linkLabel}
                  onChange={(e) => setLinkLabel(e.target.value)}
                  placeholder="Link text (e.g. Our playlist)"
                  className="rounded-lg border border-[#C9A86A]/70 bg-white px-2.5 py-1.5 font-label text-[11.5px] text-[#3E2A20] focus:border-[#7A1C24] focus:outline-none"
                />
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="rounded-lg border border-[#C9A86A]/70 bg-white px-2.5 py-1.5 font-label text-[11.5px] text-[#3E2A20] focus:border-[#7A1C24] focus:outline-none"
                />
                {linkError && (
                  <p className="font-label text-[11px] text-[#7A1C24]">{linkError}</p>
                )}
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsLinkOpen(false)}
                    className="btn-vintage-secondary px-2.5 py-1 font-label text-[11px] font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-vintage-primary px-3 py-1 text-[12px]"
                  >
                    Insert
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Right: Paper Label, Auto-save Status, Cloud Trigger & Fullscreen Toggle */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span
            id="paper-status-label"
            className="hidden xl:inline-flex items-center rounded-lg border border-[#C9A86A]/55 bg-[#FFFDF8] px-2.5 py-1 font-label text-[11px] font-medium text-[#493126]"
          >
            {paperLabel} · {fontOption.label}
          </span>

          <span
            id="save-status"
            role="status"
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-label text-[11px] font-semibold ${
              effectiveSaveStatus === 'conflict' || effectiveSaveStatus === 'error'
                ? 'border-[#741B20]/45 bg-[#FFD9E5]/65 text-[#741B20]'
                : effectiveSaveStatus === 'unsaved' || effectiveSaveStatus === 'local-unsaved'
                  ? 'border-[#C9A86A]/75 bg-[#FFEFD6] text-[#5A4234]'
                  : 'border-[#8BA375]/60 bg-[#E6EFE2] text-[#2D5A27]'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{saveStatusText}</span>
          </span>

          {!isAuthenticated ? (
            <button
              type="button"
              onClick={onSaveToCloud}
              className="btn-vintage-secondary inline-flex items-center gap-1 px-2.5 py-1 font-label text-[11px] font-semibold"
            >
              <CloudUpload className="h-3.5 w-3.5 text-[#7A1C24]" aria-hidden="true" />
              <span>Save to Cloud</span>
            </button>
          ) : effectiveSaveStatus === 'error' ? (
            <button
              type="button"
              onClick={onRetryCloudSave}
              className="btn-vintage-secondary px-2.5 py-1 font-label text-[11px] font-semibold text-[#7A1C24]"
            >
              Retry save
            </button>
          ) : isDirty ? (
            <button
              type="button"
              onClick={onSaveToCloud}
              className="btn-vintage-secondary px-2.5 py-1 font-label text-[11px] font-semibold"
            >
              Save Now
            </button>
          ) : null}

          <button
            type="button"
            id="tb-fullscreen"
            onClick={onToggleFullscreen}
            aria-label={isFullscreenPreview ? 'Restore two-column editor' : 'Expand letter canvas'}
            title={isFullscreenPreview ? 'Show sidebar controls' : 'Focus writing sheet'}
            className="btn-vintage-icon h-8 w-8 rounded-lg"
          >
            {isFullscreenPreview ? (
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Centerpiece: Large Realistic Parchment Sheet (overflow-visible outer holds Layer 6 handles; inner clips Layer 1-5 at page bounds) */}
      <div className="flex-1 flex items-center justify-center py-0.5">
        <div
          className={`relative w-full ${
            isFullscreenPreview ? 'max-w-[760px]' : 'max-w-[680px]'
          } mx-auto`}
        >
          <NewPageRevealOverlay
            revealKey={isAnimatingCurrentSheet ? revealNonce : 0}
            prefersReducedMotion={prefersReducedMotion}
          />

          <motion.article
            ref={letterSheetRef}
            id="letter-sheet"
            data-template-theme={templateId}
            data-revealing-new-page={isAnimatingCurrentSheet ? 'true' : undefined}
            onPointerDown={handleSheetPointerDown}
            initial={false}
            animate={
              isAnimatingCurrentSheet
                ? prefersReducedMotion
                  ? { opacity: [0.84, 1], scale: 1, y: 0 }
                  : { opacity: [0.06, 1], scale: [0.955, 1], y: [20, 0] }
                : { opacity: 1, scale: 1, y: 0 }
            }
            transition={
              isAnimatingCurrentSheet
                ? prefersReducedMotion
                  ? { duration: 0.14 }
                  : { duration: 0.72, delay: 0.14, ease: [0.22, 1, 0.36, 1] }
                : { duration: 0.18 }
            }
            className={`parchment-letter-sheet relative w-full rounded-lg border border-[#C9A86A]/75 px-6 sm:px-14 md:px-16 pt-14 sm:pt-20 pb-10 sm:pb-14 min-h-[540px] sm:min-h-[680px] flex flex-col justify-between overflow-visible transition-colors duration-300 ${
              activePage.backgroundConfig.texture === 'paper-dots' ? 'paper-texture' : ''
            }`}
            style={{
              backgroundColor: sheetColor,
              backgroundImage: `url("${sheetImageUrl}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center top',
              backgroundRepeat: 'no-repeat',
            }}
          >
            {/* Subtle Warm Gold Paper Light Sweep during Cinematic Reveal */}
            <AnimatePresence>
              {isAnimatingCurrentSheet && !prefersReducedMotion && (
                <motion.div
                  key={`sheet-sweep-${revealNonce}`}
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.45, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-lg"
                >
                  <motion.div
                    initial={{ x: '-115%' }}
                    animate={{ x: '135%' }}
                    transition={{ duration: 1.15, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                    style={{ willChange: 'transform' }}
                    className="h-full w-2/3 -skew-x-12 bg-[linear-gradient(90deg,transparent_0%,rgba(255,248,225,0.62)_50%,transparent_100%)]"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          {/* Ornamental Inner Gold Double Border & Corner Flourishes */}
          <div
            className="pointer-events-none absolute inset-2.5 sm:inset-3.5 rounded-md border border-[#C9A86A]/55"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-[14px] sm:inset-[18px] rounded-[4px] border border-[#C9A86A]/30"
            aria-hidden="true"
          />

          {/* Layer 2: Decorative Burgundy Satin Ribbon at Top of Sheet */}
          {showRibbon && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1 sm:top-2 inset-x-0 z-10 flex justify-center overflow-hidden rounded-t-lg"
            >
              <img
                src="/assets/editor/editor-top-ribbon.svg"
                alt=""
                className="w-[82%] max-w-[460px] h-auto opacity-95 select-none"
              />
            </div>
          )}

          {/* Layer 1: Soft Falling Environmental Leaves & Blossoms */}
          {environmentalEffect !== 'none' && (
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden rounded-lg">
              <FallingParticles
                particleTypes={EFFECT_PARTICLE_MAP[environmentalEffect]}
                density={0.38}
                animationSpeed={0.82}
              />
            </div>
          )}

          {/* Layer 2: Botanical Corner Illustrations & Postage Stamp */}
          {showBotanicalTrim && (
            <div
              id="botanical-corner"
              className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-lg"
            >
              {showStamp && (
                <div className="absolute top-6 right-4 sm:top-10 sm:right-7 flex items-start">
                  <div className="relative -mr-4 sm:-mr-6 mt-1.5 sm:mt-3 flex flex-col items-end">
                    <img
                      src="/assets/editor/editor-burgundy-sprig.svg"
                      alt="Burgundy botanical postal decoration"
                      loading="lazy"
                      decoding="async"
                      className="w-16 sm:w-32 h-auto opacity-85 -rotate-6 select-none"
                    />
                    <svg
                      viewBox="0 0 64 28"
                      className="w-10 sm:w-14 h-4 sm:h-6 text-[#741B20]/45 -mt-3 sm:-mt-4 mr-1"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.1"
                      aria-hidden="true"
                    >
                      <path d="M2 6C10 2 18 10 26 6C34 2 42 10 50 6C54 4 56 5 58 6" />
                      <path d="M2 13C10 9 18 17 26 13C34 9 42 17 50 13C54 11 56 12 58 13" />
                      <path d="M2 20C10 16 18 24 26 20C34 16 42 24 50 20C54 18 56 19 58 20" />
                    </svg>
                  </div>
                  <div className="editor-postage-stamp relative w-12 h-12 sm:w-18 sm:h-18 shrink-0 rotate-2">
                    <img
                      src="/assets/editor/editor-stamp.svg"
                      alt="Vintage garden postage stamp"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain select-none"
                    />
                  </div>
                </div>
              )}

              {showFloral && (
                <img
                  src="/assets/editor/editor-lavender-bouquet.svg"
                  alt="Lavender and baby's breath bouquet illustration"
                  loading="lazy"
                  decoding="async"
                  className="absolute bottom-14 sm:bottom-16 right-2 sm:right-6 w-14 sm:w-24 md:w-28 h-auto opacity-75 sm:opacity-90 select-none drop-shadow-[0_3px_8px_rgba(73,49,38,0.12)]"
                />
              )}

              {showTornCorner && (
                <img
                  src="/assets/editor/editor-torn-parchment.svg"
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className="absolute bottom-0 left-0 w-28 sm:w-56 md:w-64 h-auto opacity-50 sm:opacity-65 select-none"
                />
              )}
            </div>
          )}

          {/* Layer 3: Clipped Decorative Elements Behind Text */}
          <StickerArtworkLayer
            elements={activePage.elements}
            layerFilter="behind-text"
            liveOverride={liveOverride}
            onSelectElement={onSelectElement}
            onStartDrag={startDrag}
          />

          {/* Layer 4: Editable Letter Content Area (visually above behind-text, below in-front-of-text) */}
          <motion.div
            key={activePage.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
            className="pointer-events-none relative z-20 max-w-prose pt-4 sm:pt-6"
          >
            <div className="flex flex-wrap items-center gap-2 mb-3.5 sm:mb-5 pr-16 sm:pr-32">
              <span className="font-label text-[11px] font-semibold tracking-widest text-[#5A4234]/85 uppercase">
                {todayLabel}
              </span>
              <span className="h-1 w-1 rounded-full bg-[#C9A86A]" aria-hidden="true" />
              <span
                id="sheet-page-number"
                className="font-label text-[11px] font-semibold tracking-wider text-[#5A4234]/85 uppercase"
              >
                Sheet {toRomanNumeral(activePageIndex + 1)}
              </span>
            </div>

            {activePageIndex === 0 && (
              <>
                <h2
                  id="preview-title"
                  onClick={onFocusTitleInput}
                  title="Click to edit letter title"
                  className={`font-serif-editorial italic text-[28px] sm:text-[38px] font-bold text-[#7A1C24] leading-tight text-balance mb-3 sm:mb-4 break-words cursor-text ${
                    showStamp ? 'pr-16 sm:pr-36' : ''
                  }`}
                >
                  {title.trim() || 'Untitled Letter'}
                </h2>

                <div
                  aria-hidden="true"
                  className="mb-3 flex items-center gap-2 text-[#7A1C24]/70 max-w-[180px]"
                >
                  <span className="h-px flex-1 bg-[#B08A5A]/70" />
                  <span className="text-[10px]">◆</span>
                  <span className="h-px flex-1 bg-[#B08A5A]/70" />
                </div>

                <p
                  id="preview-salutation"
                  className="font-script text-[26px] sm:text-[32px] text-[#2D5A27] mb-3 sm:mb-4 break-words"
                >
                  Dearest {recipientName.trim() || 'Friend'},{' '}
                  <span className="text-[#7A1C24] text-[20px] sm:text-[22px]" aria-hidden="true">
                    ♡
                  </span>
                </p>
              </>
            )}

            <div
              id="preview-body"
              onClick={onFocusBodyInput}
              title="Click to edit message"
              className={`${fontOption.sheetTextClass} ${FONT_SIZE_CLASSES[activeFontSize]} ${TEXT_ALIGN_CLASSES[activeTextAlign]} text-pretty break-words [overflow-wrap:anywhere] leading-relaxed cursor-text ${
                activeItalic ? 'italic' : ''
              } ${showFloral ? 'pr-0 sm:pr-24 pb-6 sm:pb-4' : ''}`}
              style={{ color: activeInkColor }}
            >
              {renderedFormattedMessage}
            </div>
          </motion.div>

          {/* Layer 4 (Footer): Closing Signature & Embossed Wax Seal Footer */}
          <footer className="pointer-events-none relative z-20 mt-10 sm:mt-12 pt-4 border-t border-[#C9A86A]/45 flex items-end justify-between gap-4">
            <div>
              <p
                id="preview-signature"
                className="font-script text-[24px] sm:text-[28px] text-[#7A1C24] leading-tight"
              >
                {closingSignature.trim() || 'With love'}
              </p>
              <p className="font-label text-[9.5px] font-bold tracking-wider text-[#5A4234]/85 uppercase mt-1">
                WRITTEN ON LOVELET
              </p>
            </div>

            {showWaxNote && (
              <div className="shrink-0 wax-seal-feather-shadow rounded-full">
                <WaxSeal variant="burgundy-feather" size={42} aria-hidden="true" />
              </div>
            )}
          </footer>

          {/* Layer 5: Clipped Decorative Elements In Front of Text */}
          <StickerArtworkLayer
            elements={activePage.elements}
            layerFilter="in-front-of-text"
            liveOverride={liveOverride}
            onSelectElement={onSelectElement}
            onStartDrag={startDrag}
          />

          {/* Layer 6: Unclipped Editor-Only Selection Outline, Resize/Rotate Handles & Contextual Toolbar */}
          <StickerSelectionOverlay
            elements={activePage.elements}
            selectedElementId={selectedElementId}
            liveOverride={liveOverride}
            onStartDrag={startDrag}
            onStartResize={startResize}
            onStartRotate={startRotate}
            onCommitRotation={handleCommitRotation}
            onFlipElement={onFlipElement}
            onSetLayerPosition={onSetLayerPosition}
            onReorderLayer={onReorderLayer}
            onDuplicateElement={handleDuplicateElement}
            onResetPosition={handleResetElementPosition}
            onToggleLockElement={onToggleLockElement}
            onDeleteElement={onDeleteElement}
          />
          </motion.article>
        </div>
      </div>

      {/* Bottom Action Bar (Pagination + Add Page + Preview + Save Draft + Continue to Envelope) */}
      <div className="studio-panel rounded-2xl border border-[#C9A86A]/55 px-3 py-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <div className="inline-flex items-center gap-1 rounded-lg border border-[#C9A86A]/70 bg-[#FFFDF8] px-1 py-1 font-label text-[11px] font-semibold text-[#3E2A20] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] whitespace-nowrap">
            <button
              type="button"
              id="btn-prev-page"
              aria-label="Previous page"
              disabled={!canGoPrev}
              onClick={() => canGoPrev && onSelectPage(pages[activePageIndex - 1].id)}
              className="btn-vintage-icon h-6 w-6 rounded-md shrink-0"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="px-1.5 tabular-nums">
              Page {activePageIndex + 1} of {pages.length}
            </span>
            <button
              type="button"
              id="btn-next-page"
              aria-label="Next page"
              disabled={!canGoNext}
              onClick={() => canGoNext && onSelectPage(pages[activePageIndex + 1].id)}
              className="btn-vintage-icon h-6 w-6 rounded-md shrink-0"
            >
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            {pages.length > 1 && (
              <button
                type="button"
                onClick={() => onRemovePage(activePage.id)}
                aria-label={`Remove page ${activePageIndex + 1}`}
                title={`Remove page ${activePageIndex + 1}`}
                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[#5A4234]/75 hover:bg-[#FFD9E5] hover:text-[#7A1C24]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            id="btn-add-page"
            disabled={isRevealingNewPage}
            onClick={handleOpenAddPageConfirm}
            className="btn-vintage-secondary inline-flex items-center gap-1 px-2.5 py-1.5 font-label text-[12px] font-semibold whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Page</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            id="btn-preview-letter"
            onClick={onOpenFullPreview}
            className="btn-vintage-secondary inline-flex items-center gap-1 px-3 py-1.5 font-label text-[12px] font-semibold whitespace-nowrap shrink-0"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            id="btn-save-draft"
            onClick={onSaveDraft}
            className="btn-vintage-secondary inline-flex items-center gap-1 px-3 py-1.5 font-label text-[12px] font-semibold whitespace-nowrap shrink-0"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            id="btn-continue-envelope"
            disabled={!canContinueEnvelope}
            onClick={onContinueToEnvelope}
            className="btn-vintage-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[14px] whitespace-nowrap shrink-0"
          >
            <span>Continue to Envelope</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <ConfirmActionModal
        id="modal-confirm-new-page"
        isOpen={isAddPageConfirmOpen}
        eyebrow="Fresh Stationery"
        title="Add a Fresh Letter Page?"
        description={`A new parchment sheet will be unveiled after Page ${pages.length}. Your existing pages, text, and decorations will remain untouched.`}
        confirmLabel="Create New Page"
        cancelLabel="Cancel"
        confirmButtonId="btn-confirm-new-page"
        cancelButtonId="btn-cancel-new-page"
        onCancel={handleCancelAddPageConfirm}
        onConfirm={handleConfirmAddPage}
      />
    </section>
  );
});

LetterPreviewDesk.displayName = 'LetterPreviewDesk';

export default LetterPreviewDesk;
