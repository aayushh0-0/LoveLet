import * as React from 'react';
import {
  Check,
  CheckCircle2,
  Feather,
  FilePenLine,
  Flower2,
  type LucideIcon,
  Scroll,
  ScrollText,
  SlidersHorizontal,
  Sparkles,
  Stamp,
  Type,
  User,
  Wind,
} from 'lucide-react';
import type {
  EnvironmentalEffect,
  FontFamilyToken,
  LetterElementStyle,
  PageBackgroundConfig,
  TemplateId,
} from '@letters/shared';
import { INITIAL_TEMPLATES } from '../../stores/editor';
import {
  STITCH_EFFECT_OPTIONS,
  STITCH_FONT_OPTIONS,
  STITCH_INK_OPTIONS,
  STITCH_PAPER_OPTIONS,
  STITCH_WAX_SEAL_OPTIONS,
} from './editorOptions';

export type EditorTabId = 'details' | 'typography' | 'paper';

export interface EditorDecorToggles {
  showStamp: boolean;
  showFloral: boolean;
  showTornCorner: boolean;
}

interface ComposePanelProps {
  activePageIndex: number;
  totalPages: number;
  templateId: TemplateId;
  recipientName: string;
  title: string;
  activeMessage: string;
  closingSignature: string;
  activeFontFamily: FontFamilyToken;
  activeFontSize?: LetterElementStyle['fontSize'];
  activeTextAlign?: LetterElementStyle['textAlign'];
  activeItalic: boolean;
  activeInkColor: string;
  activeBackground: PageBackgroundConfig;
  waxSealColor: string;
  environmentalEffect: EnvironmentalEffect;
  decorToggles?: EditorDecorToggles;
  onTemplateChange: (templateId: TemplateId) => void;
  onRecipientChange: (value: string) => void;
  onTitleChange: (value: string) => void;
  onMessageChange: (value: string) => void;
  onClosingSignatureChange: (value: string) => void;
  onFontChange: (fontFamily: FontFamilyToken) => void;
  onFontSizeChange?: (fontSize: LetterElementStyle['fontSize']) => void;
  onTextAlignChange?: (textAlign: LetterElementStyle['textAlign']) => void;
  onToggleItalic: () => void;
  onInkChange: (hex: string) => void;
  onPaperChange: (config: PageBackgroundConfig) => void;
  onBotanicalTrimChange: (enabled: boolean) => void;
  onDecorToggleChange?: (patch: Partial<EditorDecorToggles>) => void;
  onWaxSealColorChange: (color: string) => void;
  onEffectChange: (effect: EnvironmentalEffect) => void;
}

const TABS: Array<{ id: EditorTabId; label: string; Icon: LucideIcon }> = [
  { id: 'details', label: 'Details', Icon: SlidersHorizontal },
  { id: 'typography', label: 'Typography', Icon: Type },
  { id: 'paper', label: 'Paper', Icon: Scroll },
];

const SIZE_OPTIONS: Array<{ value: LetterElementStyle['fontSize']; label: string }> = [
  { value: 'sm', label: 'S' },
  { value: 'md', label: 'M' },
  { value: 'lg', label: 'L' },
];

const ALIGN_OPTIONS: Array<{ value: LetterElementStyle['textAlign']; label: string }> = [
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Center' },
];

const ComposePanel: React.FC<ComposePanelProps> = ({
  activePageIndex,
  totalPages,
  templateId,
  recipientName,
  title,
  activeMessage,
  closingSignature,
  activeFontFamily,
  activeFontSize = 'md',
  activeTextAlign = 'left',
  activeItalic,
  activeInkColor,
  activeBackground,
  waxSealColor,
  environmentalEffect,
  decorToggles = { showStamp: true, showFloral: true, showTornCorner: true },
  onTemplateChange,
  onRecipientChange,
  onTitleChange,
  onMessageChange,
  onClosingSignatureChange,
  onFontChange,
  onFontSizeChange,
  onTextAlignChange,
  onToggleItalic,
  onInkChange,
  onPaperChange,
  onBotanicalTrimChange,
  onDecorToggleChange,
  onWaxSealColorChange,
  onEffectChange,
}) => {
  const [activeTab, setActiveTab] = React.useState<EditorTabId>('details');
  const botanicalTrimEnabled = activeBackground.botanicalTrim !== false;

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIdx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = TABS[(currentIdx + 1) % TABS.length];
      setActiveTab(next.id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = TABS[(currentIdx - 1 + TABS.length) % TABS.length];
      setActiveTab(prev.id);
    }
  };

  return (
    <section className="rounded-2xl border border-[#C5A16A]/55 bg-[#FFF6E6] p-4 sm:p-5 shadow-sm flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-editor-serif text-[22px] sm:text-[24px] font-bold text-[#493126] leading-tight">
          Compose Letter
        </h1>
        <span
          id="page-badge-panel"
          className="rounded-full border border-[#C5A16A]/65 bg-[#FFFDF8] px-3 py-0.5 font-label text-[11px] font-semibold text-[#493126]"
        >
          Page {activePageIndex + 1} of {totalPages}
        </span>
      </div>

      {/* Capsule Segmented 3-Tab Switcher */}
      <div
        role="tablist"
        aria-label="Editor sections"
        className="grid grid-cols-3 gap-0.5 sm:gap-1 rounded-full bg-[#EFE0C2] p-1 border border-[#C5A16A]/45"
      >
        {TABS.map(({ id, label, Icon }, idx) => {
          const isSelected = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={isSelected}
              aria-controls={`panel-${id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveTab(id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-full min-h-[36px] px-1.5 sm:px-2.5 py-1.5 font-label text-[11px] sm:text-[12px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/45 ${
                isSelected
                  ? 'bg-[#741B20] text-[#FFF4E2] shadow-sm'
                  : 'text-[#493126]/80 hover:text-[#493126] hover:bg-[#FFFDF8]/45'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Panel 1: Details */}
      <div
        role="tabpanel"
        id="panel-details"
        aria-labelledby="tab-details"
        hidden={activeTab !== 'details'}
        className={activeTab === 'details' ? 'flex flex-col gap-3.5' : 'hidden'}
      >
        {/* Stationery Template Selector */}
        <div>
          <p className="font-label text-[12px] font-semibold text-[#493126] mb-2">
            Stationery Template
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {(Object.values(INITIAL_TEMPLATES) as Array<(typeof INITIAL_TEMPLATES)[TemplateId]>).map(
              (tpl) => {
                const isSelected = templateId === tpl.id;
                const isBirthday = tpl.id === 'birthday';
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onTemplateChange(tpl.id)}
                    aria-pressed={isSelected}
                    className={`relative rounded-xl p-2.5 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/45 ${
                      isSelected
                        ? isBirthday
                          ? 'border-2 border-[#741B20] bg-[#FFFDF8] shadow-sm'
                          : 'border-2 border-[#657451] bg-[#FFFDF8] shadow-sm'
                        : isBirthday
                          ? 'border border-[#C5A16A]/60 bg-[#FFFDF8]/75 hover:border-[#741B20]/60'
                          : 'border border-[#C5A16A]/60 bg-[#EAF0E4]/75 hover:border-[#657451]/70'
                    }`}
                  >
                    {isSelected && (
                      <span
                        className={`absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full text-white shadow-sm ${
                          isBirthday ? 'bg-[#741B20]' : 'bg-[#657451]'
                        }`}
                        aria-hidden="true"
                      >
                        <Check className="h-3 w-3" strokeWidth={2.5} />
                      </span>
                    )}
                    <div
                      className={`${
                        isBirthday ? 'airmail-mini-burgundy' : 'airmail-mini-sage'
                      } p-[3px] rounded-md mb-1.5`}
                    >
                      <div className="bg-[#FFF4E2] h-10 rounded-sm flex items-center justify-center">
                        <span
                          className={`${
                            isBirthday ? 'wax-burgundy' : 'wax-olive'
                          } h-5 w-5 rounded-full inline-block`}
                        />
                      </div>
                    </div>
                    <span className="block font-label text-[11px] font-semibold text-[#493126] truncate">
                      {tpl.name}
                    </span>
                  </button>
                );
              }
            )}
          </div>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] font-semibold text-[#493126]">Recipient name</span>
          <div className="relative flex items-center">
            <User
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#493126]/60"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <input
              id="input-recipient"
              type="text"
              value={recipientName}
              onChange={(e) => onRecipientChange(e.target.value)}
              placeholder="Who is this letter for?"
              className="w-full rounded-full border border-[#C5A16A]/70 bg-[#FFFDF8]/85 pl-10 pr-4 py-2 font-label text-[13px] text-[#493126] placeholder:text-[#493126]/45 transition-colors hover:border-[#C5A16A] focus:border-[#741B20] focus:bg-[#FFFDF8] focus:outline-none focus:ring-2 focus:ring-[#741B20]/20"
            />
          </div>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] font-semibold text-[#493126]">Letter title</span>
          <div className="relative flex items-center">
            <FilePenLine
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#493126]/60"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <input
              id="input-title"
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Give your letter a title"
              className="w-full rounded-full border border-[#C5A16A]/70 bg-[#FFFDF8]/85 pl-10 pr-4 py-2 font-label text-[13px] text-[#493126] placeholder:text-[#493126]/45 transition-colors hover:border-[#C5A16A] focus:border-[#741B20] focus:bg-[#FFFDF8] focus:outline-none focus:ring-2 focus:ring-[#741B20]/20"
            />
          </div>
        </label>

        <label className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="font-label text-[12px] font-semibold text-[#493126]">
              Message on current page{' '}
              <span className="sr-only">(Page {activePageIndex + 1})</span>
            </span>
            <span id="char-count" className="font-label text-[11px] font-semibold text-[#2D5A27]">
              {activeMessage.length} chars
            </span>
          </div>
          <textarea
            id="input-body"
            rows={4}
            value={activeMessage}
            onChange={(e) => onMessageChange(e.target.value)}
            placeholder="Write your heartfelt message here..."
            className="w-full rounded-xl border border-[#C5A16A]/70 bg-[#FFFDF8]/85 px-3.5 py-2.5 font-label text-[13px] text-[#493126] leading-relaxed placeholder:text-[#493126]/45 transition-colors hover:border-[#C5A16A] focus:border-[#741B20] focus:bg-[#FFFDF8] focus:outline-none focus:ring-2 focus:ring-[#741B20]/20"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] font-semibold text-[#493126]">
            Closing signature
          </span>
          <div className="relative flex items-center">
            <Feather
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#493126]/60"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <input
              id="input-signature"
              type="text"
              value={closingSignature}
              onChange={(e) => onClosingSignatureChange(e.target.value)}
              placeholder="Yours always, ..."
              className="w-full rounded-full border border-[#C5A16A]/70 bg-[#FFFDF8]/85 pl-10 pr-4 py-2 font-label text-[13px] text-[#493126] placeholder:text-[#493126]/45 transition-colors hover:border-[#C5A16A] focus:border-[#741B20] focus:bg-[#FFFDF8] focus:outline-none focus:ring-2 focus:ring-[#741B20]/20"
            />
          </div>
        </label>
      </div>

      {/* Panel 2: Typography */}
      <div
        role="tabpanel"
        id="panel-typography"
        aria-labelledby="tab-typography"
        hidden={activeTab !== 'typography'}
        className={activeTab === 'typography' ? 'flex flex-col gap-4' : 'hidden'}
      >
        <div>
          <p className="font-label text-[12px] font-semibold text-[#493126] mb-2">
            Letter typeface
          </p>
          <div className="grid grid-cols-1 gap-2">
            {STITCH_FONT_OPTIONS.map((font) => {
              const isSelected = activeFontFamily === font.value;
              return (
                <button
                  key={font.value}
                  type="button"
                  onClick={() => onFontChange(font.value)}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/45 ${
                    isSelected
                      ? 'border-2 border-[#741B20] bg-[#FFFDF8] text-[#493126] shadow-sm'
                      : 'border-[#C5A16A]/55 bg-[#FFFDF8]/60 text-[#493126] hover:border-[#741B20]/60 hover:bg-[#FFFDF8]'
                  }`}
                >
                  <div>
                    <span className={`block ${font.previewClass}`}>{font.label}</span>
                    <span className="block font-label text-[11px] text-[#493126]/70">
                      {font.subtitle}
                    </span>
                  </div>
                  {isSelected && (
                    <CheckCircle2
                      className="h-4 w-4 text-[#741B20] shrink-0"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Text Size & Alignment */}
        {(onFontSizeChange || onTextAlignChange) && (
          <div className="grid grid-cols-2 gap-3">
            {onFontSizeChange && (
              <div>
                <p className="font-label text-[12px] font-semibold text-[#493126] mb-1.5">
                  Text Size
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {SIZE_OPTIONS.map((size) => {
                    const isSelected = activeFontSize === size.value;
                    return (
                      <button
                        key={size.value}
                        type="button"
                        onClick={() => onFontSizeChange(size.value)}
                        aria-pressed={isSelected}
                        className={`rounded-full min-h-[32px] py-1 font-label text-[11px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/45 ${
                          isSelected
                            ? 'bg-[#741B20] text-[#FFF4E2] shadow-sm'
                            : 'border border-[#C5A16A]/65 bg-[#FFFDF8] text-[#493126] hover:bg-[#F8E8D0] hover:border-[#741B20]/50'
                        }`}
                      >
                        {size.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {onTextAlignChange && (
              <div>
                <p className="font-label text-[12px] font-semibold text-[#493126] mb-1.5">
                  Alignment
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {ALIGN_OPTIONS.map((align) => {
                    const isSelected = activeTextAlign === align.value;
                    return (
                      <button
                        key={align.value}
                        type="button"
                        onClick={() => onTextAlignChange(align.value)}
                        aria-pressed={isSelected}
                        className={`rounded-full min-h-[32px] py-1 font-label text-[11px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/45 ${
                          isSelected
                            ? 'bg-[#741B20] text-[#FFF4E2] shadow-sm'
                            : 'border border-[#C5A16A]/65 bg-[#FFFDF8] text-[#493126] hover:bg-[#F8E8D0] hover:border-[#741B20]/50'
                        }`}
                      >
                        {align.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between rounded-xl border border-[#C5A16A]/55 bg-[#FFFDF8]/85 px-3.5 py-2.5">
          <div>
            <p className="font-label text-[12px] font-semibold text-[#493126]">
              Italic script flourish
            </p>
            <p className="font-label text-[11px] text-[#493126]/70">Softly slanted letter body</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={activeItalic}
            onClick={onToggleItalic}
            className={`rounded-full px-4 py-1 font-label text-[11px] font-semibold border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/45 ${
              activeItalic
                ? 'border-[#741B20] bg-[#741B20] text-[#FFF4E2] shadow-sm'
                : 'border-[#C5A16A]/65 bg-[#F8E8D0] text-[#493126] hover:border-[#741B20]/50'
            }`}
          >
            {activeItalic ? 'On' : 'Off'}
          </button>
        </div>

        <div>
          <p className="font-label text-[12px] font-semibold text-[#493126] mb-2">Ink shade</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {STITCH_INK_OPTIONS.map((ink) => {
              const isSelected = activeInkColor.toLowerCase() === ink.hex.toLowerCase();
              return (
                <button
                  key={ink.id}
                  type="button"
                  onClick={() => onInkChange(ink.hex)}
                  aria-pressed={isSelected}
                  className={`flex items-center justify-center gap-1.5 rounded-full border min-h-[34px] px-2.5 py-1 font-label text-[11px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/45 ${
                    isSelected
                      ? 'border-2 border-[#741B20] bg-[#FFFDF8] text-[#493126] shadow-sm'
                      : 'border-[#C5A16A]/60 bg-[#FFFDF8]/70 text-[#493126] hover:border-[#741B20]/60 hover:bg-[#FFFDF8]'
                  }`}
                >
                  <span
                    className={`h-3.5 w-3.5 rounded-full ring-1 ring-black/15 shrink-0 ${ink.swatchClass}`}
                  />
                  <span>{ink.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Panel 3: Paper & Botanicals */}
      <div
        role="tabpanel"
        id="panel-paper"
        aria-labelledby="tab-paper"
        hidden={activeTab !== 'paper'}
        className={activeTab === 'paper' ? 'flex flex-col gap-4' : 'hidden'}
      >
        {/* Stationery Paper — Softly Rounded Rectangular Controls */}
        <div>
          <p className="font-label text-[12px] font-semibold text-[#493126] mb-2">
            Stationery paper
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {STITCH_PAPER_OPTIONS.map((paper) => {
              const isSelected =
                activeBackground.color.toLowerCase() === paper.config.color.toLowerCase();
              return (
                <button
                  key={paper.id}
                  type="button"
                  onClick={() => onPaperChange(paper.config)}
                  aria-pressed={isSelected}
                  className={`flex items-center gap-2.5 rounded-xl border min-h-[44px] px-3 py-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/45 ${
                    isSelected
                      ? 'border-2 border-[#741B20] bg-[#FFFDF8] text-[#493126] shadow-sm'
                      : 'border-[#C5A16A]/55 bg-[#FFFDF8]/65 text-[#493126] hover:border-[#741B20]/60 hover:bg-[#FFFDF8]'
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-full border border-[#C5A16A] ring-1 ring-black/5 ${paper.swatchClass} shrink-0`}
                  />
                  <span className="font-label text-[12px] font-semibold leading-tight">
                    {paper.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Botanical & Border Trim */}
        <div>
          <p className="font-label text-[12px] font-semibold text-[#493126] mb-2">
            Botanical &amp; border trim
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onBotanicalTrimChange(true)}
              aria-pressed={botanicalTrimEnabled}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border min-h-[40px] px-3 py-2 font-label text-[12px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/45 ${
                botanicalTrimEnabled
                  ? 'border-2 border-[#741B20] bg-[#FFFDF8] text-[#493126] shadow-sm'
                  : 'border-[#C5A16A]/55 bg-[#FFFDF8]/65 text-[#493126] hover:border-[#741B20]/60 hover:bg-[#FFFDF8]'
              }`}
            >
              <Flower2 className="h-3.5 w-3.5 text-[#741B20] shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span>Pressed Botanicals</span>
            </button>
            <button
              type="button"
              onClick={() => onBotanicalTrimChange(false)}
              aria-pressed={!botanicalTrimEnabled}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border min-h-[40px] px-3 py-2 font-label text-[12px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/45 ${
                !botanicalTrimEnabled
                  ? 'border-2 border-[#741B20] bg-[#FFFDF8] text-[#493126] shadow-sm'
                  : 'border-[#C5A16A]/55 bg-[#FFFDF8]/65 text-[#493126] hover:border-[#741B20]/60 hover:bg-[#FFFDF8]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C5A16A] shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span>Clean Hairline</span>
            </button>
          </div>
        </div>

        {/* Decorative Elements — Elegant Rounded Selection Rows */}
        {onDecorToggleChange && botanicalTrimEnabled && (
          <div>
            <p className="font-label text-[12px] font-semibold text-[#493126] mb-2">
              Decorative Elements
            </p>
            <div className="flex flex-col gap-2">
              {[
                {
                  key: 'showStamp' as const,
                  label: 'Postage Stamp & Postmark',
                  checked: decorToggles.showStamp,
                  Icon: Stamp,
                },
                {
                  key: 'showFloral' as const,
                  label: 'Botanical Sprigs & Lavender',
                  checked: decorToggles.showFloral,
                  Icon: Flower2,
                },
                {
                  key: 'showTornCorner' as const,
                  label: 'Torn Paper Corner',
                  checked: decorToggles.showTornCorner,
                  Icon: ScrollText,
                },
              ].map(({ key, label, checked, Icon }) => (
                <label
                  key={key}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 cursor-pointer transition-all focus-within:ring-2 focus-within:ring-[#741B20]/45 ${
                    checked
                      ? 'border-[#741B20]/65 bg-[#FFFDF8] shadow-sm'
                      : 'border-[#C5A16A]/50 bg-[#FFFDF8]/55 hover:border-[#C5A16A] hover:bg-[#FFFDF8]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 font-label text-[12px] font-semibold text-[#493126]">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        checked ? 'text-[#741B20]' : 'text-[#493126]/60'
                      }`}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onDecorToggleChange({ [key]: e.target.checked })}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${
                      checked
                        ? 'bg-[#741B20] border-[#741B20] text-[#FFF4E2]'
                        : 'bg-[#F8E8D0] border-[#C5A16A]/70 text-transparent'
                    }`}
                  >
                    <Check className="h-3 w-3" strokeWidth={2.4} />
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Wax Seal Color — Compact Circular Color Swatches */}
        <div>
          <p className="font-label text-[12px] font-semibold text-[#493126] mb-2">
            Wax seal color
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {STITCH_WAX_SEAL_OPTIONS.map((seal) => {
              const isSelected = waxSealColor.toLowerCase() === seal.color.toLowerCase();
              return (
                <button
                  key={seal.id}
                  type="button"
                  onClick={() => onWaxSealColorChange(seal.color)}
                  aria-pressed={isSelected}
                  className={`flex items-center justify-center gap-1.5 rounded-full border min-h-[34px] px-2.5 py-1 font-label text-[11px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/45 ${
                    isSelected
                      ? 'border-2 border-[#741B20] bg-[#FFFDF8] text-[#493126] shadow-sm'
                      : 'border-[#C5A16A]/60 bg-[#FFFDF8]/70 text-[#493126] hover:border-[#741B20]/60 hover:bg-[#FFFDF8]'
                  }`}
                >
                  <span
                    className={`h-3.5 w-3.5 rounded-full ring-1 ring-black/15 shrink-0 ${seal.swatchClass}`}
                  />
                  <span>{seal.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Falling Atmosphere */}
        <div>
          <label
            htmlFor="stitch-effect-select"
            className="flex items-center gap-1.5 font-label text-[12px] font-semibold text-[#493126] mb-1.5"
          >
            <Wind className="h-3.5 w-3.5 text-[#2D5A27]" strokeWidth={1.85} aria-hidden="true" />
            <span>Falling atmosphere</span>
          </label>
          <select
            id="stitch-effect-select"
            value={environmentalEffect}
            onChange={(e) => onEffectChange(e.target.value as EnvironmentalEffect)}
            className="w-full rounded-xl border border-[#C5A16A]/70 bg-[#FFFDF8] px-3.5 py-2 font-label text-[13px] font-medium text-[#493126] transition-colors hover:border-[#C5A16A] focus:border-[#741B20] focus:outline-none focus:ring-2 focus:ring-[#741B20]/20"
          >
            {STITCH_EFFECT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
};

export default ComposePanel;
