import * as React from 'react';
import { motion } from 'framer-motion';
import { renderToStaticMarkup } from 'react-dom/server';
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
import type { EditorDecorToggles } from './ComposePanel';
import ConfirmActionModal from './ConfirmActionModal';
import LetterComposition from './LetterComposition';
import NewPageRevealOverlay from './NewPageRevealOverlay';
import {
  resolveFontOption,
  resolvePaperLabel,
} from './editorOptions';
import { renderFormattedLetterText } from './formatLetterText';
import {
  paginateLetterText,
  serializeLetterPageRange,
} from './letterPagination';
import {
  StickerSelectionOverlay,
  useStickerInteraction,
} from './StickerCanvasLayer';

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
  onReflowMessage: (segments: string[]) => void;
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
  onReflowMessage,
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
  const firstPageProbeRef = React.useRef<HTMLElement | null>(null);
  const continuationPageProbeRef = React.useRef<HTMLElement | null>(null);
  const alternateContinuationProbeRef = React.useRef<HTMLElement | null>(null);
  const prevPageCountRef = React.useRef(pages.length);
  const pendingNewPageRevealRef = React.useRef(false);
  const [pageCapacities, setPageCapacities] = React.useState<[number, number, number]>([
    0, 0, 0,
  ]);
  const [pageMeasureWidths, setPageMeasureWidths] = React.useState<[number, number, number]>([
    0, 0, 0,
  ]);
  const [paginationRevision, setPaginationRevision] = React.useState(0);

  const firstProbePage = pages[0] ?? activePage;
  const continuationProbePage = pages[1] ?? firstProbePage;
  const firstHasTrim = firstProbePage.backgroundConfig.botanicalTrim !== false;
  const continuationHasTrim = continuationProbePage.backgroundConfig.botanicalTrim !== false;
  const alternateContinuationHasTrim = !continuationHasTrim;
  const alternateContinuationProbePage = React.useMemo(
    () => ({
      ...continuationProbePage,
      backgroundConfig: {
        ...continuationProbePage.backgroundConfig,
        botanicalTrim: alternateContinuationHasTrim,
      },
    }),
    [continuationProbePage, alternateContinuationHasTrim]
  );

  React.useLayoutEffect(() => {
    let isMounted = true;
    const getBody = (sheet: HTMLElement | null) =>
      sheet?.querySelector<HTMLElement>('[data-letter-message]') ?? null;
    const firstBody = getBody(firstPageProbeRef.current);
    const continuationBody = getBody(continuationPageProbeRef.current);
    const alternateContinuationBody = getBody(alternateContinuationProbeRef.current);
    if (!firstBody || !continuationBody || !alternateContinuationBody) return undefined;

    const updateCapacities = () => {
      if (!isMounted) return;
      const next: [number, number, number] = [
        firstBody.clientHeight,
        continuationBody.clientHeight,
        alternateContinuationBody.clientHeight,
      ];
      const nextWidths: [number, number, number] = [
        firstBody.clientWidth,
        continuationBody.clientWidth,
        alternateContinuationBody.clientWidth,
      ];
      setPageCapacities((current) =>
        current.every((value, index) => value === next[index]) ? current : next
      );
      setPageMeasureWidths((current) =>
        current.every((value, index) => value === nextWidths[index]) ? current : nextWidths
      );
    };

    updateCapacities();
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateCapacities) : null;
    observer?.observe(firstBody);
    observer?.observe(continuationBody);
    observer?.observe(alternateContinuationBody);
    const handleWindowResize = () => {
      updateCapacities();
      setPaginationRevision((revision) => revision + 1);
    };
    window.addEventListener('resize', handleWindowResize);
    void document.fonts?.ready.then(updateCapacities);

    return () => {
      isMounted = false;
      observer?.disconnect();
      window.removeEventListener('resize', handleWindowResize);
    };
  }, [
    activeFontFamily,
    activeFontSize,
    activeItalic,
    activeTextAlign,
    closingSignature,
    decorToggles.showFloral,
    decorToggles.showStamp,
    decorToggles.showWaxNote,
    firstHasTrim,
    pages[0]?.id,
    recipientName,
    title,
    continuationHasTrim,
    alternateContinuationHasTrim,
    pages[1]?.id,
  ]);

  React.useLayoutEffect(() => {
    if (
      !activeMessage ||
      pageCapacities.some((capacity) => capacity <= 0) ||
      pageMeasureWidths.some((width) => width <= 0)
    ) {
      return;
    }

    const createMeasureElement = (sheet: HTMLElement | null) => {
      const body = sheet?.querySelector<HTMLElement>('[data-letter-message]');
      if (!body || body.clientWidth <= 0) return null;
      const measureElement = body.cloneNode(false) as HTMLElement;
      measureElement.removeAttribute('id');
      Object.assign(measureElement.style, {
        position: 'fixed',
        left: '-10000px',
        top: '0',
        display: 'block',
        flex: 'none',
        width: `${body.clientWidth}px`,
        height: 'auto',
        minHeight: '0',
        maxHeight: 'none',
        overflow: 'visible',
        transform: 'none',
        boxSizing: 'border-box',
      });
      document.body.appendChild(measureElement);
      return measureElement;
    };

    const measures = [
      createMeasureElement(firstPageProbeRef.current),
      createMeasureElement(continuationPageProbeRef.current),
      createMeasureElement(alternateContinuationProbeRef.current),
    ];
    if (measures.some((measure) => !measure)) {
      measures.forEach((measure) => measure?.remove());
      return;
    }

    try {
      const defaultContinuationCapacity =
        firstHasTrim === continuationHasTrim ? pageCapacities[1] : pageCapacities[2];
      const pageCapacitiesByIndex = [
        pageCapacities[0],
        ...pages.slice(1).map((page) =>
          (page.backgroundConfig.botanicalTrim !== false) === continuationHasTrim
            ? pageCapacities[1]
            : pageCapacities[2]
        ),
        defaultContinuationCapacity,
      ];
      const ranges = paginateLetterText(
        activeMessage,
        pageCapacitiesByIndex,
        (text, start, end, page) => {
        const pageHasTrim = (pages[page] ?? firstProbePage).backgroundConfig.botanicalTrim !== false;
        const measureIndex =
          page === 0 ? 0 : pageHasTrim === continuationHasTrim ? 1 : 2;
        const measureElement = measures[measureIndex]!;
        const candidate = serializeLetterPageRange(text, start, end);
        measureElement.innerHTML = renderToStaticMarkup(renderFormattedLetterText(candidate));
        return Math.max(
          measureElement.scrollHeight,
          measureElement.getBoundingClientRect().height
        );
        }
      );
      onReflowMessage(
        ranges.map(({ start, end }) => serializeLetterPageRange(activeMessage, start, end))
      );
    } finally {
      measures.forEach((measure) => measure?.remove());
    }
  }, [
    activeFontFamily,
    activeFontSize,
    activeItalic,
    activeMessage,
    activeTextAlign,
    closingSignature,
    decorToggles.showFloral,
    decorToggles.showStamp,
    decorToggles.showWaxNote,
    firstHasTrim,
    onReflowMessage,
    pageCapacities,
    pageMeasureWidths,
    paginationRevision,
    recipientName,
    title,
    continuationHasTrim,
    firstProbePage,
    pages,
  ]);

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
  const hasAutomaticPages = pages.some((page) => page.id.startsWith('auto-page-'));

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

  const activePageMessage =
    activePage.elements.find((element) => element.type === 'text')?.content.text ?? '';
  const renderedFormattedMessage = React.useMemo(
    () => renderFormattedLetterText(activePageMessage),
    [activePageMessage]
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

          <motion.div
            data-revealing-new-page={isAnimatingCurrentSheet ? 'true' : undefined}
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
            className="relative mx-auto w-full max-w-[680px]"
          >
            <LetterComposition
              ref={letterSheetRef}
              page={activePage}
              pageIndex={activePageIndex}
              templateId={templateId}
              title={title}
              recipientName={recipientName}
              closingSignature={closingSignature}
              dateLabel={todayLabel}
              environmentalEffect={environmentalEffect}
              message={renderedFormattedMessage}
              messageStyle={{
                fontFamily: activeFontFamily,
                fontSize: activeFontSize,
                textAlign: activeTextAlign,
                italic: activeItalic,
                color: activeInkColor,
              }}
              showStamp={showStamp}
              showFloral={showFloral}
              showTornCorner={showTornCorner}
              showRibbon={showRibbon}
              showWaxNote={showWaxNote}
              isRevealingNewPage={isAnimatingCurrentSheet}
              revealNonce={revealNonce}
              prefersReducedMotion={prefersReducedMotion}
              liveOverride={liveOverride}
              onSelectElement={onSelectElement}
              onStartDrag={startDrag}
              onSheetPointerDown={handleSheetPointerDown}
              onFocusTitleInput={onFocusTitleInput}
              onFocusBodyInput={onFocusBodyInput}
              selectionOverlay={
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
              }
            />
          </motion.div>
        </div>
      </div>

      {/* Bottom Action Bar (Pagination + Add Page + Preview + Save Draft + Continue to Envelope) */}
      <div className="studio-panel min-w-0 rounded-2xl border border-[#C9A86A]/55 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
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
            {pages.length > 1 && !hasAutomaticPages && (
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

        <div className="flex min-w-0 w-full flex-wrap items-center gap-1.5 xl:w-auto xl:shrink-0">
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

      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-[-10000px] top-0 z-[-1] w-[680px]"
        style={{ visibility: 'hidden' }}
      >
        <LetterComposition
          ref={firstPageProbeRef}
          canvasId="letter-pagination-first-probe"
          page={firstProbePage}
          pageIndex={0}
          templateId={templateId}
          title={title}
          recipientName={recipientName}
          closingSignature={closingSignature}
          dateLabel={todayLabel}
          environmentalEffect="none"
          message={null}
          messageStyle={{
            fontFamily: activeFontFamily,
            fontSize: activeFontSize,
            textAlign: activeTextAlign,
            italic: activeItalic,
            color: activeInkColor,
          }}
          showStamp={firstHasTrim && decorToggles.showStamp}
          showFloral={firstHasTrim && decorToggles.showFloral}
          showTornCorner={false}
          showRibbon={false}
          showWaxNote={false}
          readOnly
          isPaginationProbe
        />
        <LetterComposition
          ref={continuationPageProbeRef}
          canvasId="letter-pagination-continuation-probe"
          page={continuationProbePage}
          pageIndex={1}
          templateId={templateId}
          title={title}
          recipientName={recipientName}
          closingSignature={closingSignature}
          dateLabel={todayLabel}
          environmentalEffect="none"
          message={null}
          messageStyle={{
            fontFamily: activeFontFamily,
            fontSize: activeFontSize,
            textAlign: activeTextAlign,
            italic: activeItalic,
            color: activeInkColor,
          }}
          showStamp={continuationHasTrim && decorToggles.showStamp}
          showFloral={continuationHasTrim && decorToggles.showFloral}
          showTornCorner={false}
          showRibbon={false}
          showWaxNote={false}
          readOnly
          isPaginationProbe
        />
        <LetterComposition
          ref={alternateContinuationProbeRef}
          canvasId="letter-pagination-alternate-continuation-probe"
          page={alternateContinuationProbePage}
          pageIndex={1}
          templateId={templateId}
          title={title}
          recipientName={recipientName}
          closingSignature={closingSignature}
          dateLabel={todayLabel}
          environmentalEffect="none"
          message={null}
          messageStyle={{
            fontFamily: activeFontFamily,
            fontSize: activeFontSize,
            textAlign: activeTextAlign,
            italic: activeItalic,
            color: activeInkColor,
          }}
          showStamp={alternateContinuationHasTrim && decorToggles.showStamp}
          showFloral={alternateContinuationHasTrim && decorToggles.showFloral}
          showTornCorner={false}
          showRibbon={false}
          showWaxNote={false}
          readOnly
          isPaginationProbe
        />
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
