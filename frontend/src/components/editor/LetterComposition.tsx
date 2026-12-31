import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type {
  EnvironmentalEffect,
  LetterElement,
  LetterElementStyle,
  LetterPage,
  TemplateId,
} from '@letters/shared';
import FallingParticles from '../FallingParticles';
import WaxSeal from '../ui/WaxSeal';
import {
  resolveFontOption,
  resolveStationerySheetUrl,
  toRomanNumeral,
} from './editorOptions';
import type { LiveStickerOverride } from './StickerCanvasLayer';
import { StickerArtworkLayer } from './StickerCanvasLayer';

const CANVAS_SIZE = 680;

const EFFECT_PARTICLE_MAP: Record<Exclude<EnvironmentalEffect, 'none'>, ('maple' | 'blossom')[]> = {
  petals: ['blossom'],
  maple: ['maple'],
  both: ['maple', 'blossom'],
};

const FONT_SIZE_CLASSES: Record<NonNullable<LetterElementStyle['fontSize']>, string> = {
  sm: '!text-[16px]',
  md: '',
  lg: '!text-[23px]',
  xl: '!text-[27px]',
};

const TEXT_ALIGN_CLASSES: Record<NonNullable<LetterElementStyle['textAlign']>, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

export interface LetterCompositionProps {
  canvasId?: string;
  page: LetterPage;
  pageIndex: number;
  templateId: TemplateId;
  title: string;
  recipientName: string;
  closingSignature: string;
  dateLabel?: string;
  environmentalEffect: EnvironmentalEffect;
  message: React.ReactNode;
  messageStyle: Pick<
    LetterElementStyle,
    'fontFamily' | 'fontSize' | 'textAlign' | 'italic' | 'color'
  >;
  showRibbon?: boolean;
  showStamp?: boolean;
  showFloral?: boolean;
  showTornCorner?: boolean;
  showWaxNote?: boolean;
  isRevealingNewPage?: boolean;
  revealNonce?: number;
  prefersReducedMotion?: boolean;
  isPaginationProbe?: boolean;
  liveOverride?: LiveStickerOverride | null;
  readOnly?: boolean;
  onSelectElement?: (elementId: string | null) => void;
  onStartDrag?: (
    element: LetterElement,
    index: number,
    event: React.PointerEvent<HTMLElement>
  ) => void;
  onSheetPointerDown?: () => void;
  onFocusTitleInput?: () => void;
  onFocusBodyInput?: () => void;
  selectionOverlay?: React.ReactNode;
}

const LetterComposition = React.forwardRef<HTMLElement, LetterCompositionProps>(
  (
    {
      canvasId = 'letter-sheet',
      page,
      pageIndex,
      templateId,
      title,
      recipientName,
      closingSignature,
      dateLabel,
      environmentalEffect,
      message,
      messageStyle,
      showRibbon = true,
      showStamp = true,
      showFloral = true,
      showTornCorner = true,
      showWaxNote = true,
      isRevealingNewPage = false,
      revealNonce = 0,
      prefersReducedMotion = false,
      isPaginationProbe = false,
      liveOverride,
      readOnly = false,
      onSelectElement,
      onStartDrag,
      onSheetPointerDown,
      onFocusTitleInput,
      onFocusBodyInput,
      selectionOverlay,
    },
    forwardedRef
  ) => {
    const frameRef = React.useRef<HTMLDivElement | null>(null);
    const [scale, setScale] = React.useState(1);
    const fontOption = resolveFontOption(messageStyle.fontFamily ?? 'body');
    const showBotanicalTrim = page.backgroundConfig.botanicalTrim !== false;
    const sheetImageUrl = resolveStationerySheetUrl(page.backgroundConfig.color || '#FFF6D0');

    React.useLayoutEffect(() => {
      const frame = frameRef.current;
      if (!frame) return undefined;

      const updateScale = () => {
        const width = frame.clientWidth || frame.getBoundingClientRect().width || CANVAS_SIZE;
        const nextScale = Math.min(1, width / CANVAS_SIZE);
        setScale((current) => (Math.abs(current - nextScale) < 0.001 ? current : nextScale));
      };

      updateScale();
      if (typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(updateScale);
        observer.observe(frame);
        return () => observer.disconnect();
      }

      window.addEventListener('resize', updateScale);
      return () => window.removeEventListener('resize', updateScale);
    }, []);

    return (
      <div
        ref={frameRef}
        data-letter-canvas-frame
        data-testid={isPaginationProbe ? undefined : 'letter-canvas-frame'}
        data-canvas-scale={scale}
        className="relative mx-auto w-full max-w-[680px] overflow-visible"
        style={{ height: CANVAS_SIZE * scale }}
      >
        <article
          ref={forwardedRef}
          id={canvasId}
          data-letter-canvas
          data-testid={isPaginationProbe ? undefined : 'letter-canvas'}
          data-canvas-width={CANVAS_SIZE}
          data-canvas-height={CANVAS_SIZE}
          data-template-theme={templateId}
          data-revealing-new-page={isRevealingNewPage ? 'true' : undefined}
          onPointerDown={onSheetPointerDown}
          className={`parchment-letter-sheet absolute left-0 top-0 box-border flex h-[680px] w-[680px] flex-col justify-between overflow-visible rounded-lg border border-[#C9A86A]/75 px-[64px] pb-[56px] pt-[80px] ${
            page.backgroundConfig.texture === 'paper-dots' ? 'paper-texture' : ''
          }`}
          style={{
            backgroundColor: page.backgroundConfig.color || '#FFF6D0',
            backgroundImage: `url("${sheetImageUrl}")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center top',
            backgroundRepeat: 'no-repeat',
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          <AnimatePresence>
            {isRevealingNewPage && !prefersReducedMotion && (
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

          {!isPaginationProbe && environmentalEffect !== 'none' && (
            <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-lg">
              <FallingParticles
                particleTypes={EFFECT_PARTICLE_MAP[environmentalEffect]}
                density={0.38}
                animationSpeed={0.82}
              />
            </div>
          )}

          {showBotanicalTrim && !isPaginationProbe && (
            <div
              data-letter-trim
              id={readOnly ? undefined : 'botanical-corner'}
              className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-lg"
            >
              {showRibbon && (
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-2 flex justify-center overflow-hidden rounded-t-lg"
                >
                  <img
                    src="/assets/editor/editor-top-ribbon.svg"
                    alt=""
                    className="h-auto w-[82%] max-w-[460px] select-none opacity-95"
                  />
                </div>
              )}
              {showStamp && (
                <div className="absolute right-7 top-10 flex items-start">
                  <div className="relative -mr-6 mt-3 flex flex-col items-end">
                    <img
                      src="/assets/editor/editor-burgundy-sprig.svg"
                      alt="Burgundy botanical postal decoration"
                      loading="lazy"
                      decoding="async"
                      className="h-auto w-32 select-none opacity-85 -rotate-6"
                    />
                    <svg
                      viewBox="0 0 64 28"
                      className="-mr-1 -mt-4 h-6 w-14 text-[#741B20]/45"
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
                  <div className="editor-postage-stamp relative h-[72px] w-[72px] shrink-0 rotate-2">
                    <img
                      src="/assets/editor/editor-stamp.svg"
                      alt="Vintage garden postage stamp"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full select-none object-contain"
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
                  className="absolute bottom-16 right-6 h-auto w-24 select-none opacity-90 drop-shadow-[0_3px_8px_rgba(73,49,38,0.12)]"
                />
              )}
              {showTornCorner && (
                <img
                  src="/assets/editor/editor-torn-parchment.svg"
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  className="absolute bottom-0 left-0 h-auto w-56 select-none opacity-65"
                />
              )}
            </div>
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[14px] rounded-md border border-[#C9A86A]/55"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[18px] rounded-[4px] border border-[#C9A86A]/30"
          />

          {!isPaginationProbe && (
            <StickerArtworkLayer
              elements={page.elements}
              layerFilter="behind-text"
              readOnly={readOnly}
              liveOverride={liveOverride}
              onSelectElement={onSelectElement}
              onStartDrag={onStartDrag}
            />
          )}

          <div className="pointer-events-none relative z-20 flex min-h-0 max-w-prose flex-1 flex-col pt-6">
            <div className="mb-5 flex flex-wrap items-center gap-2 pr-32">
              {dateLabel && (
                <>
                  <span className="font-label text-[11px] font-semibold uppercase tracking-widest text-[#5A4234]/85">
                    {dateLabel}
                  </span>
                  <span className="h-1 w-1 rounded-full bg-[#C9A86A]" aria-hidden="true" />
                </>
              )}
              <span
                data-letter-page-number
                id={readOnly ? undefined : 'sheet-page-number'}
                className="font-label text-[11px] font-semibold uppercase tracking-wider text-[#5A4234]/85"
              >
                Sheet {toRomanNumeral(pageIndex + 1)}
              </span>
            </div>

            {pageIndex === 0 && (
              <>
                <h2
                  data-letter-heading
                  id={readOnly ? undefined : 'preview-title'}
                  onClick={onFocusTitleInput}
                  title={readOnly ? undefined : 'Click to edit letter title'}
                  className={`mb-4 break-words font-serif-editorial text-balance text-[38px] font-bold italic leading-tight text-[#7A1C24] ${
                    showStamp ? 'pr-36' : ''
                  } ${readOnly ? '' : 'cursor-text'}`}
                >
                  {title.trim() || 'Untitled Letter'}
                </h2>
                <div
                  aria-hidden="true"
                  className="mb-3 flex max-w-[180px] items-center gap-2 text-[#7A1C24]/70"
                >
                  <span className="h-px flex-1 bg-[#B08A5A]/70" />
                  <span className="text-[10px]">◆</span>
                  <span className="h-px flex-1 bg-[#B08A5A]/70" />
                </div>
                <p
                  data-letter-recipient-name
                  id={readOnly ? undefined : 'preview-salutation'}
                  className="mb-4 break-words font-script text-[32px] text-[#2D5A27]"
                >
                  Dearest {recipientName.trim() || 'Friend'},{' '}
                  <span className="text-[22px] text-[#7A1C24]" aria-hidden="true">
                    ♡
                  </span>
                </p>
              </>
            )}

            <div
              id={readOnly ? undefined : 'preview-body'}
              data-letter-message
              onClick={onFocusBodyInput}
              title={readOnly ? undefined : 'Click to edit message'}
              tabIndex={readOnly ? 0 : undefined}
              className={`pointer-events-auto min-h-0 flex-1 overflow-hidden break-words leading-relaxed [overflow-wrap:anywhere] ${
                fontOption.sheetTextClass
              } ${FONT_SIZE_CLASSES[messageStyle.fontSize ?? 'md']} ${
                TEXT_ALIGN_CLASSES[messageStyle.textAlign ?? 'left']
              } ${messageStyle.italic ? 'italic' : ''} ${
                showFloral ? 'pr-24 pb-4' : ''
              } ${readOnly ? '' : 'cursor-text'}`}
              style={{ color: messageStyle.color ?? '#493126' }}
            >
              {message}
            </div>
          </div>

          <footer className="pointer-events-none relative z-20 mt-12 flex items-end justify-between gap-4 border-t border-[#C9A86A]/45 pt-4">
            <div>
              <p
                data-letter-signature
                id={readOnly ? undefined : 'preview-signature'}
                className="font-script text-[28px] leading-tight text-[#7A1C24]"
              >
                {closingSignature.trim() || 'With love'}
              </p>
              <p className="mt-1 font-label text-[9.5px] font-bold tracking-wider text-[#5A4234]/85 uppercase">
                WRITTEN ON LOVELET
              </p>
            </div>
            {showWaxNote && !isPaginationProbe && (
              <div className="wax-seal-feather-shadow shrink-0 rounded-full">
                <WaxSeal variant="burgundy-feather" size={42} aria-hidden="true" />
              </div>
            )}
          </footer>

          {!isPaginationProbe && (
            <StickerArtworkLayer
              elements={page.elements}
              layerFilter="in-front-of-text"
              readOnly={readOnly}
              liveOverride={liveOverride}
              onSelectElement={onSelectElement}
              onStartDrag={onStartDrag}
            />
          )}
          {!isPaginationProbe && selectionOverlay}
          <div className="pointer-events-none absolute inset-0 z-[30] rounded-lg" aria-hidden="true">
            <div className="absolute inset-0 rounded-lg border border-[#C9A86A]/15" />
          </div>
        </article>
      </div>
    );
  }
);

LetterComposition.displayName = 'LetterComposition';

export default LetterComposition;
