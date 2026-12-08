import * as React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, Plus, X } from 'lucide-react';
import type {
  EnvironmentalEffect,
  FontFamilyToken,
  LetterElementStyle,
  LetterPage,
  TemplateId,
} from '@letters/shared';
import FallingParticles from '../FallingParticles';
import { useReducedMotion } from '../../hooks/useMedia';
import type { EditorDecorToggles } from './ComposePanel';
import {
  resolveFontOption,
  resolvePaperLabel,
  toRomanNumeral,
} from './editorOptions';

const EFFECT_PARTICLE_MAP: Record<Exclude<EnvironmentalEffect, 'none'>, ('maple' | 'blossom')[]> = {
  petals: ['blossom'],
  maple: ['maple'],
  both: ['maple', 'blossom'],
};

const FONT_SIZE_CLASSES: Record<NonNullable<LetterElementStyle['fontSize']>, string> = {
  sm: '!text-[15px] sm:!text-[16px]',
  md: '',
  lg: '!text-[21px] sm:!text-[23px]',
  xl: '!text-[24px] sm:!text-[26px]',
};

const TEXT_ALIGN_CLASSES: Record<NonNullable<LetterElementStyle['textAlign']>, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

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
  onSelectPage: (pageId: string) => void;
  onAddPage: () => void;
  onRemovePage: (pageId: string) => void;
}

const LetterPreviewDesk: React.FC<LetterPreviewDeskProps> = ({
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
  decorToggles = { showStamp: true, showFloral: true, showTornCorner: true },
  onSelectPage,
  onAddPage,
  onRemovePage,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const fontOption = resolveFontOption(activeFontFamily);
  const paperLabel = resolvePaperLabel(activePage.backgroundConfig.color);
  const showBotanicalTrim = activePage.backgroundConfig.botanicalTrim !== false;

  const showStamp = showBotanicalTrim && decorToggles.showStamp;
  const showFloral = showBotanicalTrim && decorToggles.showFloral;
  const showTornCorner = showBotanicalTrim && decorToggles.showTornCorner;

  const todayLabel = React.useMemo(() => {
    try {
      return new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return 'December 7, 2026';
    }
  }, []);

  const canGoPrev = activePageIndex > 0;
  const canGoNext = activePageIndex < pages.length - 1;
  const sheetColor = activePage.backgroundConfig.color || '#FFF4E2';

  return (
    <section className="flex flex-col gap-4">
      {/* Page Navigation & Style Indicator Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl sm:rounded-full border border-[#C5A16A]/55 bg-[#FFF6E6] px-3.5 sm:px-4 py-2 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            id="btn-prev-page"
            aria-label="Previous page"
            disabled={!canGoPrev}
            onClick={() => canGoPrev && onSelectPage(pages[activePageIndex - 1].id)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#C5A16A]/60 bg-[#FFFDF8] text-[#493126] transition-colors hover:bg-[#F8E8D0] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/40"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            {pages.map((page, index) => {
              const isSelected = page.id === activePage.id;
              return (
                <div key={page.id} className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onSelectPage(page.id)}
                    className={`rounded-full px-3.5 py-1 font-label text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/40 ${
                      isSelected
                        ? 'bg-[#741B20] text-[#FFF4E2] shadow-sm'
                        : 'border border-[#C5A16A]/60 bg-[#FFFDF8] text-[#493126] hover:bg-[#F8E8D0]'
                    }`}
                  >
                    Page {index + 1}
                  </button>
                  {pages.length > 1 && isSelected && (
                    <button
                      type="button"
                      onClick={() => onRemovePage(page.id)}
                      aria-label={`Remove page ${index + 1}`}
                      title={`Remove page ${index + 1}`}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#493126]/70 hover:bg-[#FFD9E5] hover:text-[#741B20] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/40"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            id="btn-next-page"
            aria-label="Next page"
            disabled={!canGoNext}
            onClick={() => canGoNext && onSelectPage(pages[activePageIndex + 1].id)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#C5A16A]/60 bg-[#FFFDF8] text-[#493126] transition-colors hover:bg-[#F8E8D0] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/40"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            id="paper-status-label"
            className="rounded-full border border-[#C5A16A]/60 bg-[#FFFDF8] px-3.5 py-1 font-label text-[12px] font-medium text-[#493126]"
          >
            {paperLabel} · {fontOption.label}
          </span>
          <button
            type="button"
            id="btn-add-page"
            onClick={onAddPage}
            className="inline-flex items-center gap-1 rounded-full border border-[#C5A16A] bg-[#FFFDF8] px-3.5 py-1 font-label text-[12px] font-semibold text-[#493126] hover:bg-[#F8E8D0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/40"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            <span>New Page</span>
          </button>
        </div>
      </div>

      {/* Live Parchment Letter Sheet */}
      <article
        id="letter-sheet"
        data-template-theme={templateId}
        className={`letter-sheet-paper relative rounded-sm border border-[#C5A16A]/70 p-5 sm:p-10 md:p-14 min-h-[440px] sm:min-h-[640px] lg:min-h-[740px] flex flex-col justify-between transition-colors duration-page-turn ease-page-turn overflow-hidden ${
          activePage.backgroundConfig.texture === 'paper-dots' ? 'paper-texture' : ''
        }`}
        style={{ backgroundColor: sheetColor }}
      >
        {/* Inner Heirloom Gold Hairline Frame */}
        <div
          className="pointer-events-none absolute inset-2.5 sm:inset-3.5 border border-[#C5A16A]/40"
          aria-hidden="true"
        />

        {/* Environmental Particles */}
        {environmentalEffect !== 'none' && (
          <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
            <FallingParticles
              particleTypes={EFFECT_PARTICLE_MAP[environmentalEffect]}
              density={0.45}
              animationSpeed={0.85}
            />
          </div>
        )}

        {/* Independent Decorative Assets (gated by Pressed Botanicals / Clean Hairline) */}
        {showBotanicalTrim && (
          <div id="botanical-corner" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            {/* 1 & 2. Upper-Right Vintage Garden Postage Stamp + Burgundy Branch / Postal Cancellation */}
            {showStamp && (
              <div className="absolute top-4 right-4 sm:top-7 sm:right-8 flex items-start">
                {/* Burgundy watercolor botanical garland + wavy postal cancellation overlapping stamp edge */}
                <div className="relative -mr-4 sm:-mr-6 mt-1.5 sm:mt-3 flex flex-col items-end">
                  <img
                    src="/assets/editor/editor-burgundy-sprig.png"
                    alt="Burgundy botanical postal decoration"
                    loading="lazy"
                    decoding="async"
                    className="w-16 sm:w-36 h-auto opacity-75 sm:opacity-85 -rotate-6 select-none"
                  />
                  <svg
                    viewBox="0 0 64 28"
                    className="w-10 sm:w-16 h-5 sm:h-7 text-[#741B20]/45 -mt-3 sm:-mt-4 mr-1"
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

                {/* Vintage Postage Stamp */}
                <div className="editor-postage-stamp relative w-12 h-12 sm:w-20 sm:h-20 shrink-0 rotate-2">
                  <img
                    src="/assets/editor/editor-stamp.png"
                    alt="Vintage garden postage stamp"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain select-none"
                  />
                </div>
              </div>
            )}

            {/* 3. Lower-Right Lavender & Baby's Breath Bouquet */}
            {showFloral && (
              <img
                src="/assets/editor/editor-lavender-bouquet.png"
                alt="Lavender and baby's breath bouquet illustration"
                loading="lazy"
                decoding="async"
                className="absolute bottom-10 sm:bottom-16 right-2 sm:right-6 w-16 sm:w-28 md:w-32 h-auto opacity-65 sm:opacity-90 select-none drop-shadow-[0_3px_8px_rgba(73,49,38,0.12)]"
              />
            )}

            {/* 4. Lower-Left Torn Parchment Botanical Corner */}
            {showTornCorner && (
              <img
                src="/assets/editor/editor-torn-parchment.png"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="absolute bottom-0 left-0 w-32 sm:w-64 md:w-72 h-auto opacity-40 sm:opacity-55 select-none"
              />
            )}
          </div>
        )}

        {/* Letter Content */}
        <motion.div
          key={activePage.id}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
          className="relative z-20 max-w-prose"
        >
          <div className="flex flex-wrap items-center gap-2 mb-4 sm:mb-6 pr-16 sm:pr-32">
            <span className="font-label text-[11px] sm:text-[12px] font-semibold tracking-widest text-[#493126]/70 uppercase">
              {todayLabel}
            </span>
            <span className="h-1 w-1 rounded-full bg-[#C5A16A]" aria-hidden="true" />
            <span
              id="sheet-page-number"
              className="font-label text-[11px] sm:text-[12px] font-semibold tracking-wider text-[#493126]/75 uppercase"
            >
              Sheet {toRomanNumeral(activePageIndex + 1)}
            </span>
          </div>

          {activePageIndex === 0 && (
            <>
              <h2
                id="preview-title"
                className={`font-editor-serif text-[26px] sm:text-[40px] font-bold text-[#741B20] leading-tight text-balance mb-4 sm:mb-6 break-words ${
                  showStamp ? 'pr-16 sm:pr-44' : ''
                }`}
              >
                {title.trim() || 'Untitled Letter'}
              </h2>

              <p
                id="preview-salutation"
                className="font-script text-[24px] sm:text-[34px] text-[#2D5A27] mb-4 sm:mb-5 break-words"
              >
                Dearest {recipientName.trim() || 'Friend'},{' '}
                <span className="text-[#741B20] text-[20px] sm:text-[24px]" aria-hidden="true">
                  ♡
                </span>
              </p>
            </>
          )}

          <div
            id="preview-body"
            className={`${fontOption.sheetTextClass} ${FONT_SIZE_CLASSES[activeFontSize]} ${TEXT_ALIGN_CLASSES[activeTextAlign]} text-pretty whitespace-pre-line break-words [overflow-wrap:anywhere] leading-relaxed ${
              activeItalic ? 'italic' : ''
            } ${showFloral ? 'pr-0 sm:pr-28 pb-8 sm:pb-4' : ''}`}
            style={{ color: activeInkColor }}
          >
            {activeMessage || 'Your heartfelt message will appear here as you write...'}
          </div>
        </motion.div>

        {/* Letter Footer & Signature */}
        <footer className="relative z-20 mt-12 sm:mt-14 pt-5 sm:pt-6 border-t border-[#C5A16A]/45 flex items-end justify-between gap-4">
          <div>
            <p
              id="preview-signature"
              className="font-script text-[26px] sm:text-[30px] text-[#741B20]"
            >
              {closingSignature.trim() || 'With love'}
            </p>
            <p className="font-label text-[11px] font-medium text-[#493126]/70 mt-1">
              Written on Aesthetic Letters
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A16A]/50 bg-[#FFFDF8] text-[#741B20] shadow-sm"
              aria-hidden="true"
            >
              <Heart className="h-4 w-4 fill-current/15" strokeWidth={1.85} />
            </span>
          </div>
        </footer>
      </article>
    </section>
  );
};

export default LetterPreviewDesk;
