import * as React from 'react';
import {
  BadgeCheck,
  BookOpen,
  Check,
  CheckCircle2,
  Feather,
  FilePenLine,
  FilePlus2,
  Flower2,
  Heart,
  Leaf,
  Lightbulb,
  type LucideIcon,
  Mail,
  Palette,
  ScrollText,
  Send,
  Sparkles,
  Stamp,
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
import type { DecorativeElementAsset } from './elementsCatalog';
import ElementsLibraryPanel from './ElementsLibraryPanel';
import Heartseal from './Heartseal';
import {
  resolveStationeryPresetId,
  STATIONERY_PRESETS,
  type StationeryPreset,
  STITCH_EFFECT_OPTIONS,
  STITCH_FONT_OPTIONS,
  STITCH_INK_OPTIONS,
  STITCH_PAPER_OPTIONS,
  STITCH_WAX_SEAL_OPTIONS,
  WRITING_AID_TONES,
  WRITING_INSPIRATION_PROMPTS,
} from './editorOptions';

export type EditorTabId = 'details' | 'design' | 'elements' | 'writing-aid' | 'seal-send';

export interface EditorDecorToggles {
  showStamp: boolean;
  showFloral: boolean;
  showTornCorner: boolean;
  showRibbon: boolean;
  showWaxNote: boolean;
}

interface ComposePanelProps {
  activePageIndex: number;
  totalPages: number;
  templateId: TemplateId;
  templateName: string;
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
  canContinue: boolean;
  placedStickerCount?: number;
  recentlyAddedAssetId?: string | null;
  messageInputRef?: React.RefObject<HTMLTextAreaElement>;
  onSelectStationery: (preset: StationeryPreset) => void;
  onAddDecorativeElement: (asset: DecorativeElementAsset) => void;
  onRecipientChange: (value: string) => void;
  onTitleChange: (value: string) => void;
  onMessageChange: (value: string) => void;
  onClosingSignatureChange: (value: string) => void;
  onFontChange: (fontFamily: FontFamilyToken) => void;
  onFontSizeChange: (fontSize: LetterElementStyle['fontSize']) => void;
  onTextAlignChange: (textAlign: LetterElementStyle['textAlign']) => void;
  onToggleItalic: () => void;
  onInkChange: (hex: string) => void;
  onPaperChange: (config: PageBackgroundConfig) => void;
  onBotanicalTrimChange: (enabled: boolean) => void;
  onDecorToggleChange: (patch: Partial<EditorDecorToggles>) => void;
  onWaxSealColorChange: (color: string) => void;
  onEffectChange: (effect: EnvironmentalEffect) => void;
  onContinueToEnvelope: () => void;
  onPublishLetter: () => void;
  onNewLetter?: () => void;
  isNewLetterBusy?: boolean;
  resetTabNonce?: number;
}

const RAIL_TABS: Array<{ id: EditorTabId; label: string; Icon: LucideIcon }> = [
  { id: 'details', label: 'Details', Icon: Mail },
  { id: 'design', label: 'Design', Icon: Palette },
  { id: 'elements', label: 'Elements', Icon: Leaf },
  { id: 'writing-aid', label: 'Writing Aid', Icon: Sparkles },
  { id: 'seal-send', label: 'Seal & Send', Icon: BadgeCheck },
];

const SIZE_OPTIONS: Array<{ value: LetterElementStyle['fontSize']; label: string }> = [
  { value: 'sm', label: 'S' },
  { value: 'md', label: 'M' },
  { value: 'lg', label: 'L' },
];

const ALIGN_OPTIONS: Array<{ value: LetterElementStyle['textAlign']; label: string }> = [
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Center' },
  { value: 'right', label: 'Right' },
];

const ComposePanel: React.FC<ComposePanelProps> = React.memo(({
  activePageIndex,
  totalPages,
  templateId,
  templateName,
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
  decorToggles = {
    showStamp: true,
    showFloral: true,
    showTornCorner: true,
    showRibbon: true,
    showWaxNote: true,
  },
  canContinue,
  placedStickerCount = 0,
  recentlyAddedAssetId = null,
  messageInputRef,
  onSelectStationery,
  onAddDecorativeElement,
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
  onContinueToEnvelope,
  onPublishLetter,
  onNewLetter,
  isNewLetterBusy = false,
  resetTabNonce = 0,
}) => {
  const [activeTab, setActiveTab] = React.useState<EditorTabId>('details');
  const [selectedAidToneId, setSelectedAidToneId] = React.useState<string>(
    WRITING_AID_TONES[0].id
  );
  const promptCycleRef = React.useRef(0);

  React.useEffect(() => {
    if (resetTabNonce > 0) {
      setActiveTab('details');
    }
  }, [resetTabNonce]);

  const botanicalTrimEnabled = activeBackground.botanicalTrim !== false;
  const activePresetId = resolveStationeryPresetId(activeBackground.color, templateId);
  const selectedAidTone =
    WRITING_AID_TONES.find((t) => t.id === selectedAidToneId) ?? WRITING_AID_TONES[0];

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIdx: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = RAIL_TABS[(currentIdx + 1) % RAIL_TABS.length];
      setActiveTab(next.id);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = RAIL_TABS[(currentIdx - 1 + RAIL_TABS.length) % RAIL_TABS.length];
      setActiveTab(prev.id);
    }
  };

  const appendPromptText = (snippet: string) => {
    const trimmed = activeMessage.trim();
    const nextMessage = trimmed ? `${activeMessage.trimEnd()}\n\n${snippet}` : snippet;
    onMessageChange(nextMessage);
  };

  const handleRandomPrompt = () => {
    const prompt =
      WRITING_INSPIRATION_PROMPTS[promptCycleRef.current % WRITING_INSPIRATION_PROMPTS.length];
    promptCycleRef.current += 1;
    appendPromptText(prompt.text);
  };

  // Letter completion progress (5 checks matching design reference)
  const progressChecks = [
    { key: 'tpl', label: 'Choose stationery', done: true },
    { key: 'rec', label: 'Add recipient name', done: recipientName.trim().length > 0 },
    { key: 'title', label: 'Add letter title', done: title.trim().length > 0 },
    { key: 'body', label: 'Write your message', done: activeMessage.trim().length > 0 },
    { key: 'sig', label: 'Add a closing signature', done: closingSignature.trim().length > 0 },
  ];
  const completedCount = progressChecks.filter((item) => item.done).length;
  const progressPercent = Math.round((completedCount / progressChecks.length) * 100);

  return (
    <section
      aria-label="Letter composition workspace controls"
      className="studio-panel rounded-2xl border border-[#C9A86A]/65 flex flex-col sm:flex-row overflow-hidden lg:min-h-[780px]"
    >
      {/* Dedicated 5-Section Vertical Rail (desktop/tablet) / Top Segmented Rail (mobile) */}
      <nav
        role="tablist"
        aria-label="Editor sections"
        className="sm:w-20 shrink-0 border-b sm:border-b-0 sm:border-r border-[#B08A5A]/65 bg-[linear-gradient(180deg,#F2E2C7_0%,#E8D2AE_100%)] py-2 sm:py-4 px-2 grid grid-cols-5 sm:flex sm:flex-col items-center gap-1.5 sm:gap-2.5 shadow-[inset_-1px_0_0_rgba(255,253,248,0.6),inset_0_1px_0_rgba(255,253,248,0.75)]"
      >
        <span
          className="hidden sm:block font-serif-editorial text-[11px] text-[#8C6A32]/85 tracking-widest select-none"
          aria-hidden="true"
        >
          ✦
        </span>
        {RAIL_TABS.map(({ id, label, Icon }, idx) => {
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
              className="rail-btn w-full h-12 sm:h-16 rounded-xl px-1 flex flex-col items-center justify-center gap-0.5 sm:gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
            >
              <Icon className="h-[18px] w-[18px] sm:h-5 sm:w-5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span className="font-label text-[9.5px] sm:text-[10px] font-semibold leading-tight text-center">
                {label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Scrollable Editor Content Column */}
      <div className="flex-1 p-4 sm:p-5 overflow-y-auto editor-scroll">
        {onNewLetter && (
          <div className="mb-3.5 pb-3 border-b border-[#C9A86A]/45 flex items-center justify-between gap-2">
            <div className="min-w-0 flex items-center gap-1.5">
              <Feather className="h-3.5 w-3.5 text-[#76242B] shrink-0" aria-hidden="true" />
              <span className="font-label text-[11px] font-bold tracking-[0.12em] uppercase text-[#5A4234]/85 truncate">
                LoveLet Studio
              </span>
            </div>
            <button
              type="button"
              id="btn-new-letter"
              disabled={isNewLetterBusy}
              onClick={onNewLetter}
              className="btn-vintage-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <FilePlus2 className="h-3.5 w-3.5 text-[#D6BD8A]" aria-hidden="true" />
              <span>New Letter</span>
            </button>
          </div>
        )}

        {/* 1. DETAILS PANEL */}
        <div
          role="tabpanel"
          id="panel-details"
          aria-labelledby="tab-details"
          hidden={activeTab !== 'details'}
          className={activeTab === 'details' ? 'flex flex-col gap-3.5' : 'hidden'}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h1 className="font-serif-editorial text-[23px] sm:text-[25px] font-bold text-[#7A1C24] leading-tight">
                Compose Your Letter
              </h1>
              <p className="font-label text-[12px] text-[#5A4234]/85 mt-0.5">
                Craft something heartfelt and timeless ♡
              </p>
            </div>
            <span
              id="page-badge-panel"
              className="inline-flex items-center gap-1 rounded-lg border border-[#C9A86A]/65 bg-[#FFFDF8] px-2.5 py-1 font-label text-[11px] font-semibold text-[#493126] shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]"
            >
              Page {activePageIndex + 1} of {totalPages}
            </span>
          </div>

          {/* 8 Stationery Styles Quick Selector */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="font-label text-[12px] font-bold text-[#3E2A20]">
                Stationery Template
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('design')}
                className="btn-vintage-tertiary px-2 py-0.5 font-label text-[11px] font-semibold text-[#7A1C24]"
              >
                See All →
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {STATIONERY_PRESETS.map((preset) => {
                const isSelected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-label={preset.label}
                    aria-pressed={isSelected}
                    onClick={() => onSelectStationery(preset)}
                    className={`group relative rounded-lg bg-[#FFFDF8] p-1 text-center transition-all hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A1C24]/55 ${
                      isSelected
                        ? 'border-2 border-[#7A1C24] shadow-sm'
                        : 'border border-[#C9A86A]/65 hover:border-[#7A1C24]/70'
                    }`}
                  >
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute -top-1.5 -right-1.5 z-10 h-4 w-4 rounded-full bg-[#7A1C24] text-[#FFFDF8] flex items-center justify-center text-[10px]"
                      >
                        <Check className="h-2.5 w-2.5" strokeWidth={2.7} />
                      </span>
                    )}
                    <img
                      src={preset.thumbUrl}
                      alt={`${preset.label} stationery`}
                      loading="lazy"
                      decoding="async"
                      className="w-full aspect-square object-cover rounded-sm mb-1 select-none"
                    />
                    <span className="block font-label text-[9px] font-semibold text-[#3E2A20] leading-tight line-clamp-2">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recipient Name & Letter Title */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-bold text-[#3E2A20]">
                Recipient Name
              </span>
              <div className="relative flex items-center">
                <User
                  className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#5A4234]/75"
                  aria-hidden="true"
                />
                <input
                  id="input-recipient"
                  type="text"
                  value={recipientName}
                  onChange={(e) => onRecipientChange(e.target.value)}
                  placeholder="Dearest Friend"
                  className="w-full rounded-full border border-[#C9A86A]/70 bg-[#FFFDF8] pl-8 pr-3 py-1.5 font-label text-[12px] text-[#3E2A20] placeholder:text-[#5A4234]/45 focus:border-[#7A1C24] focus:outline-none focus:ring-1 focus:ring-[#7A1C24]"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-[12px] font-bold text-[#3E2A20]">
                Letter Title
              </span>
              <div className="relative flex items-center">
                <FilePenLine
                  className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#5A4234]/75"
                  aria-hidden="true"
                />
                <input
                  id="input-title"
                  type="text"
                  value={title}
                  onChange={(e) => onTitleChange(e.target.value)}
                  placeholder="A Note for You"
                  className="w-full rounded-full border border-[#C9A86A]/70 bg-[#FFFDF8] pl-8 pr-3 py-1.5 font-label text-[12px] text-[#3E2A20] placeholder:text-[#5A4234]/45 focus:border-[#7A1C24] focus:outline-none focus:ring-1 focus:ring-[#7A1C24]"
                />
              </div>
            </label>
          </div>

          {/* Your Message & Character Count */}
          <label className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="font-label text-[12px] font-bold text-[#3E2A20]">
                Your Message{' '}
                <span className="sr-only">on current page (Page {activePageIndex + 1})</span>
              </span>
              <span
                id="char-count"
                className="font-label text-[11px] font-medium text-[#5A4234] tabular-nums"
              >
                {activeMessage.length} / 2000
              </span>
            </div>
            <textarea
              ref={messageInputRef}
              id="input-body"
              rows={4}
              value={activeMessage}
              onChange={(e) => onMessageChange(e.target.value)}
              placeholder="Write your heartfelt message here..."
              className="w-full rounded-xl border border-[#C9A86A]/70 bg-[#FFFDF8] px-3.5 py-2.5 font-label text-[12.5px] text-[#3E2A20] leading-relaxed placeholder:text-[#5A4234]/45 focus:border-[#7A1C24] focus:outline-none focus:ring-1 focus:ring-[#7A1C24]"
            />
          </label>

          {/* Closing Signature */}
          <label className="flex flex-col gap-1">
            <span className="font-label text-[12px] font-bold text-[#3E2A20]">
              Closing Signature
            </span>
            <div className="relative flex items-center">
              <Feather
                className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#5A4234]/75"
                aria-hidden="true"
              />
              <input
                id="input-signature"
                type="text"
                value={closingSignature}
                onChange={(e) => onClosingSignatureChange(e.target.value)}
                placeholder="With love"
                className="w-full rounded-full border border-[#C9A86A]/70 bg-[#FFFDF8] pl-8 pr-3 py-1.5 font-label text-[12px] text-[#3E2A20] placeholder:text-[#5A4234]/45 focus:border-[#7A1C24] focus:outline-none focus:ring-1 focus:ring-[#7A1C24]"
              />
            </div>
          </label>

          {/* Writing Inspiration Prompt Chips */}
          <div className="rounded-xl border border-[#C9A86A]/55 bg-[#F6EBDA]/80 p-3">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 font-label text-[11px] font-bold text-[#3E2A20]">
                <Lightbulb className="h-3.5 w-3.5 text-[#C9A86A]" aria-hidden="true" />
                Need a little inspiration?
              </span>
              <button
                type="button"
                onClick={handleRandomPrompt}
                className="btn-vintage-tertiary px-2 py-0.5 font-label text-[11px] font-semibold text-[#7A1C24]"
              >
                Try a writing prompt
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {WRITING_INSPIRATION_PROMPTS.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => appendPromptText(chip.text)}
                  className="btn-vintage-chip inline-flex items-center gap-1 px-2.5 py-1 font-label text-[11px] font-semibold"
                >
                  {chip.icon === 'heart' && (
                    <Heart className="h-3 w-3 text-[#7A1C24]" aria-hidden="true" />
                  )}
                  {chip.icon === 'leaf' && (
                    <Leaf className="h-3 w-3 text-[#2D5A27]" aria-hidden="true" />
                  )}
                  {chip.icon === 'flower' && (
                    <Flower2 className="h-3 w-3 text-[#7A1C24]" aria-hidden="true" />
                  )}
                  {chip.icon === 'book' && (
                    <BookOpen className="h-3 w-3 text-[#5A4234]" aria-hidden="true" />
                  )}
                  <span>{chip.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Your Letter's Progress Card */}
          <div className="rounded-xl border border-[#C9A86A]/60 bg-[#FFFDF8]/90 p-3.5">
            <div className="flex items-center justify-between mb-1">
              <span className="font-label text-[12px] font-bold text-[#3E2A20]">
                Your Letter&apos;s Progress
              </span>
              <span
                id="letter-progress-count"
                className="font-label text-[12px] font-bold text-[#7A1C24] tabular-nums"
              >
                {completedCount} / {progressChecks.length}
              </span>
            </div>
            <p className="font-label text-[11px] text-[#5A4234]/80 mb-2">
              {completedCount === progressChecks.length
                ? 'Your letter is complete and ready to seal!'
                : 'Almost there! Add your heartfelt lines to make it complete.'}
            </p>
            <div className="h-1.5 w-full rounded-full bg-[#EFE0C5] overflow-hidden mb-3">
              <div
                className="h-full rounded-full bg-[#7A1C24] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <ul className="flex flex-col gap-1.5 font-label text-[11px]">
              {progressChecks.map((item) => (
                <li
                  key={item.key}
                  className={`flex items-center gap-2 ${
                    item.done ? 'text-[#3E2A20]' : 'text-[#5A4234]/75'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-4 w-4 rounded-full flex items-center justify-center text-[10px] ${
                      item.done
                        ? 'bg-[#7A1C24] text-[#FFFDF8]'
                        : 'border border-[#C9A86A] bg-[#FFFDF8]'
                    }`}
                  >
                    {item.done ? <Check className="h-2.5 w-2.5" strokeWidth={2.7} /> : null}
                  </span>
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 2. DESIGN PANEL (Stationery Gallery + Paper + Typography + Ink + Borders) */}
        <div
          role="tabpanel"
          id="panel-design"
          aria-labelledby="tab-design"
          hidden={activeTab !== 'design'}
          className={activeTab === 'design' ? 'flex flex-col gap-4' : 'hidden'}
        >
          <div>
            <h2 className="font-serif-editorial text-[22px] font-bold text-[#7A1C24]">
              Paper &amp; Typography
            </h2>
            <p className="font-label text-[12px] text-[#5A4234]/80">
              Browse all 8 stationery sheets, paper grain, ink, and borders.
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="font-label text-[12px] font-bold text-[#3E2A20]">
                Stationery Gallery (8 Designs)
              </p>
              <span className="font-label text-[10px] font-semibold text-[#7A1C24]">
                Instant Preview
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {STATIONERY_PRESETS.map((preset) => {
                const isSelected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-label={preset.altLabel}
                    aria-pressed={isSelected}
                    onClick={() => onSelectStationery(preset)}
                    className={`relative rounded-xl bg-[#FFFDF8] p-1.5 text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A1C24]/55 ${
                      isSelected
                        ? 'border-2 border-[#7A1C24] shadow-sm'
                        : 'border border-[#C9A86A]/65 hover:border-[#7A1C24]/70'
                    }`}
                  >
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute top-2 right-2 z-10 h-4 w-4 rounded-full bg-[#7A1C24] text-[#FFFDF8] flex items-center justify-center"
                      >
                        <Check className="h-2.5 w-2.5" strokeWidth={2.7} />
                      </span>
                    )}
                    <img
                      src={preset.thumbUrl}
                      alt={preset.altLabel}
                      loading="lazy"
                      decoding="async"
                      className="w-full aspect-square object-cover rounded-md mb-1.5"
                    />
                    <span className="block font-label text-[11px] font-semibold text-[#3E2A20]">
                      {preset.label}
                    </span>
                    {preset.altLabel !== preset.label && (
                      <span className="block font-label text-[10px] text-[#5A4234]/75">
                        {preset.altLabel}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="font-label text-[12px] font-bold text-[#3E2A20] mb-2">
              Paper Texture &amp; Tone
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {STITCH_PAPER_OPTIONS.map((paper) => {
                const isSelected =
                  activeBackground.color.toLowerCase() === paper.config.color.toLowerCase();
                return (
                  <button
                    key={paper.id}
                    type="button"
                    onClick={() => onPaperChange(paper.config)}
                    aria-pressed={isSelected}
                    className={`flex items-center gap-2 rounded-lg p-2 font-label text-[11px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A1C24]/55 ${
                      isSelected
                        ? 'border-2 border-[#7A1C24] bg-[#FFFDF8] text-[#3E2A20] shadow-sm'
                        : 'border border-[#C9A86A]/65 bg-[#FFFDF8]/75 text-[#3E2A20] hover:border-[#7A1C24]/60'
                    }`}
                  >
                    <span
                      className={`h-4 w-4 rounded-full border border-[#C9A86A] ${paper.swatchClass} shrink-0`}
                    />
                    <span className="truncate">{paper.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="font-label text-[12px] font-bold text-[#3E2A20] mb-2">
              Typography Selection
            </p>
            <div className="grid grid-cols-1 gap-2">
              {STITCH_FONT_OPTIONS.map((font) => {
                const isSelected = activeFontFamily === font.value;
                return (
                  <button
                    key={font.value}
                    type="button"
                    onClick={() => onFontChange(font.value)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A1C24]/55 ${
                      isSelected
                        ? 'border-2 border-[#7A1C24] bg-[#FFFDF8] shadow-sm'
                        : 'border-[#C9A86A]/65 bg-[#FFFDF8]/75 hover:border-[#7A1C24]/60'
                    }`}
                  >
                    <div>
                      <span className={`block ${font.previewClass} text-[#3E2A20]`}>
                        {font.label}
                      </span>
                      <span className="block font-label text-[10.5px] text-[#5A4234]/75">
                        {font.subtitle}
                      </span>
                    </div>
                    {isSelected && (
                      <CheckCircle2
                        className="h-4 w-4 text-[#7A1C24] shrink-0"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="font-label text-[12px] font-bold text-[#3E2A20] mb-1.5">Font Size</p>
              <div className="grid grid-cols-3 gap-1.5">
                {SIZE_OPTIONS.map((size) => {
                  const isSelected = activeFontSize === size.value;
                  return (
                    <button
                      key={size.value}
                      type="button"
                      onClick={() => onFontSizeChange(size.value)}
                      aria-pressed={isSelected}
                      className={`py-1.5 font-label text-[11px] font-semibold ${
                        isSelected ? 'btn-vintage-primary' : 'btn-vintage-secondary'
                      }`}
                    >
                      {size.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="font-label text-[12px] font-bold text-[#3E2A20] mb-1.5">
                Text Alignment
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {ALIGN_OPTIONS.map((align) => {
                  const isSelected = activeTextAlign === align.value;
                  return (
                    <button
                      key={align.value}
                      type="button"
                      onClick={() => onTextAlignChange(align.value)}
                      aria-pressed={isSelected}
                      className={`py-1.5 font-label text-[11px] font-semibold ${
                        isSelected ? 'btn-vintage-primary' : 'btn-vintage-secondary'
                      }`}
                    >
                      {align.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#C9A86A]/55 bg-[#FFFDF8] px-3.5 py-2.5">
            <div>
              <p className="font-label text-[12px] font-bold text-[#3E2A20]">
                Italic script flourish
              </p>
              <p className="font-label text-[11px] text-[#5A4234]/75">Softly slanted letter body</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={activeItalic}
              onClick={onToggleItalic}
              className={`rounded-full px-4 py-1 font-label text-[11px] font-semibold border transition-all ${
                activeItalic
                  ? 'border-[#7A1C24] bg-[#7A1C24] text-[#FFF8EE]'
                  : 'border-[#C9A86A]/70 bg-[#F8E8D0] text-[#3E2A20]'
              }`}
            >
              {activeItalic ? 'On' : 'Off'}
            </button>
          </div>

          <div>
            <p className="font-label text-[12px] font-bold text-[#3E2A20] mb-1.5">Text Colour</p>
            <div className="flex flex-wrap gap-2">
              {STITCH_INK_OPTIONS.map((ink) => {
                const isSelected = activeInkColor.toLowerCase() === ink.hex.toLowerCase();
                return (
                  <button
                    key={ink.id}
                    type="button"
                    onClick={() => onInkChange(ink.hex)}
                    aria-pressed={isSelected}
                    className={`btn-vintage-chip px-3 py-1 font-label text-[11px] font-semibold inline-flex items-center gap-1.5 ${
                      isSelected ? 'border-2 border-[#7A1C24] font-bold' : ''
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${ink.swatchClass}`} />
                    <span>{ink.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="font-label text-[12px] font-bold text-[#3E2A20] mb-1.5">
              Decorative Borders &amp; Botanicals
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onBotanicalTrimChange(true)}
                aria-pressed={botanicalTrimEnabled}
                className={`btn-vintage-secondary px-3 py-2 font-label text-[11px] font-semibold ${
                  botanicalTrimEnabled ? 'border-2 border-[#7A1C24] text-[#7A1C24]' : ''
                }`}
              >
                Pressed Botanicals
              </button>
              <button
                type="button"
                onClick={() => onBotanicalTrimChange(false)}
                aria-pressed={!botanicalTrimEnabled}
                className={`btn-vintage-secondary px-3 py-2 font-label text-[11px] font-semibold ${
                  !botanicalTrimEnabled ? 'border-2 border-[#7A1C24] text-[#7A1C24]' : ''
                }`}
              >
                Clean Hairline
              </button>
            </div>
          </div>
        </div>

        {/* 3. ELEMENTS PANEL — Scrapbook Decorative Studio + Sheet Accents */}
        <div
          role="tabpanel"
          id="panel-elements"
          aria-labelledby="tab-elements"
          hidden={activeTab !== 'elements'}
          className={activeTab === 'elements' ? 'flex flex-col gap-4' : 'hidden'}
        >
          <ElementsLibraryPanel
            recentlyAddedAssetId={recentlyAddedAssetId}
            onInsertElement={onAddDecorativeElement}
          />

          <div className="flex items-center justify-between rounded-xl border border-[#C9A86A]/55 bg-[#FFFDF8]/90 px-3 py-2 font-label text-[11px] text-[#5A4234]">
            <span>Click any artwork to place it on your letter.</span>
            <span className="font-bold text-[#7A1C24] tabular-nums shrink-0 ml-2">
              {placedStickerCount} on sheet
            </span>
          </div>

          <div className="pt-2 border-t border-[#C9A86A]/45 flex flex-col gap-2.5">
            <p className="font-label text-[11.5px] font-bold text-[#3E2A20]">
              Stationery Corner Accents
            </p>
            <div className="flex flex-col gap-1.5">
              {[
                {
                  key: 'showRibbon' as const,
                  label: 'Burgundy Satin Ribbon Bow',
                  checked: decorToggles.showRibbon,
                  Icon: Sparkles,
                },
                {
                  key: 'showFloral' as const,
                  label: 'Botanical Corner Illustrations',
                  checked: decorToggles.showFloral,
                  Icon: Flower2,
                },
                {
                  key: 'showStamp' as const,
                  label: 'Postage Stamp & Postmark',
                  checked: decorToggles.showStamp,
                  Icon: Stamp,
                },
                {
                  key: 'showTornCorner' as const,
                  label: 'Torn Paper Corner Accent',
                  checked: decorToggles.showTornCorner,
                  Icon: ScrollText,
                },
                {
                  key: 'showWaxNote' as const,
                  label: 'Wax Seal Signature Footer',
                  checked: decorToggles.showWaxNote,
                  Icon: BadgeCheck,
                },
              ].map(({ key, label, checked, Icon }) => (
                <label
                  key={key}
                  className="flex items-center justify-between rounded-xl border border-[#C9A86A]/55 bg-[#FFFDF8] px-3 py-2 cursor-pointer hover:border-[#7A1C24]/50"
                >
                  <span className="flex items-center gap-2 font-label text-[11.5px] font-semibold text-[#3E2A20]">
                    <Icon className="h-3.5 w-3.5 text-[#7A1C24]" aria-hidden="true" />
                    <span>{label}</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onDecorToggleChange({ [key]: e.target.checked })}
                    className="h-4 w-4 rounded border-[#C9A86A] text-[#7A1C24] focus:ring-[#7A1C24]"
                  />
                </label>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="stitch-effect-select"
              className="flex items-center gap-1.5 font-label text-[12px] font-bold text-[#3E2A20] mb-1.5"
            >
              <Wind className="h-3.5 w-3.5 text-[#2D5A27]" aria-hidden="true" />
              <span>Falling Atmosphere</span>
            </label>
            <select
              id="stitch-effect-select"
              value={environmentalEffect}
              onChange={(e) => onEffectChange(e.target.value as EnvironmentalEffect)}
              className="w-full rounded-xl border border-[#C9A86A]/70 bg-[#FFFDF8] px-3.5 py-2 font-label text-[12.5px] font-medium text-[#3E2A20] focus:border-[#7A1C24] focus:outline-none focus:ring-1 focus:ring-[#7A1C24]"
            >
              {STITCH_EFFECT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 4. WRITING AID PANEL */}
        <div
          role="tabpanel"
          id="panel-writing-aid"
          aria-labelledby="tab-writing-aid"
          hidden={activeTab !== 'writing-aid'}
          className={activeTab === 'writing-aid' ? 'flex flex-col gap-4' : 'hidden'}
        >
          <div>
            <h2 className="font-serif-editorial text-[22px] font-bold text-[#7A1C24]">
              Writing Aid
            </h2>
            <p className="font-label text-[12px] text-[#5A4234]/80">
              Choose an occasion and tone for curated opening and closing lines.
            </p>
          </div>

          <div>
            <p className="font-label text-[12px] font-bold text-[#3E2A20] mb-1.5">
              Occasion &amp; Tone
            </p>
            <div className="flex flex-wrap gap-1.5">
              {WRITING_AID_TONES.map((tone) => {
                const isSelected = tone.id === selectedAidToneId;
                return (
                  <button
                    key={tone.id}
                    type="button"
                    onClick={() => setSelectedAidToneId(tone.id)}
                    aria-pressed={isSelected}
                    className={`rounded-full px-3 py-1 font-label text-[11px] font-semibold transition-colors ${
                      isSelected
                        ? 'bg-[#7A1C24] text-[#FFF8EE]'
                        : 'border border-[#C9A86A]/70 bg-[#FFFDF8] text-[#3E2A20] hover:border-[#7A1C24]/55'
                    }`}
                  >
                    {tone.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-[#C9A86A]/60 bg-[#FFFDF8] p-3.5 flex flex-col gap-2">
            <span className="font-label text-[11px] font-bold text-[#7A1C24]">
              Suggested Opening Line
            </span>
            <p className="font-garamond italic text-[15px] text-[#3E2A20] leading-relaxed">
              &ldquo;{selectedAidTone.opening}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => appendPromptText(selectedAidTone.opening)}
              className="btn-vintage-primary-green self-start px-3.5 py-1 text-[12px]"
            >
              Insert Suggestion
            </button>
          </div>

          <div className="rounded-xl border border-[#C9A86A]/60 bg-[#FFFDF8] p-3.5 flex flex-col gap-2">
            <span className="font-label text-[11px] font-bold text-[#7A1C24]">
              Suggested Closing Line
            </span>
            <p className="font-garamond italic text-[15px] text-[#3E2A20] leading-relaxed">
              &ldquo;{selectedAidTone.closing}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => appendPromptText(selectedAidTone.closing)}
              className="btn-vintage-primary-green self-start px-3.5 py-1 text-[12px]"
            >
              Insert Suggestion
            </button>
          </div>
        </div>

        {/* 5. SEAL & SEND PANEL */}
        <div
          role="tabpanel"
          id="panel-seal-send"
          aria-labelledby="tab-seal-send"
          hidden={activeTab !== 'seal-send'}
          className={activeTab === 'seal-send' ? 'flex flex-col gap-4' : 'hidden'}
        >
          <div>
            <h2 className="font-serif-editorial text-[22px] font-bold text-[#7A1C24]">
              Seal &amp; Send
            </h2>
            <p className="font-label text-[12px] text-[#5A4234]/80">
              Select your wax seal color, tap the Heartseal stamp, and prepare delivery.
            </p>
          </div>

          <div>
            <p className="font-label text-[12px] font-bold text-[#3E2A20] mb-2">Wax Seal Color</p>
            <div className="flex flex-wrap gap-2">
              {STITCH_WAX_SEAL_OPTIONS.map((seal) => {
                const isSelected = waxSealColor.toLowerCase() === seal.color.toLowerCase();
                return (
                  <button
                    key={seal.id}
                    type="button"
                    onClick={() => onWaxSealColorChange(seal.color)}
                    aria-pressed={isSelected}
                    className={`btn-vintage-chip px-3 py-1 font-label text-[11px] font-semibold inline-flex items-center gap-1.5 ${
                      isSelected ? 'border-2 border-[#7A1C24] font-bold' : ''
                    }`}
                  >
                    <span className={`h-3 w-3 rounded-full ring-1 ring-black/15 ${seal.swatchClass}`} />
                    <span>{seal.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <Heartseal
            recipientName={recipientName}
            templateId={templateId}
            templateName={templateName}
            pageCount={totalPages}
            waxSealColor={waxSealColor}
          />

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              id="rail-open-envelope-btn"
              disabled={!canContinue}
              onClick={onContinueToEnvelope}
              className="btn-vintage-primary w-full py-2.5 text-[15px]"
            >
              Continue to Envelope →
            </button>
            <button
              type="button"
              disabled={!canContinue}
              onClick={onPublishLetter}
              className="btn-vintage-secondary w-full inline-flex items-center justify-center gap-2 py-2 font-label text-[13px] font-semibold"
            >
              <Send className="h-3.5 w-3.5 text-[#7A1C24]" aria-hidden="true" />
              <span>Publish Letter</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
});

ComposePanel.displayName = 'ComposePanel';

export default ComposePanel;
