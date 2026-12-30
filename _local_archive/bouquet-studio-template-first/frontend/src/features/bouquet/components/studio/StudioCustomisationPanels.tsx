import * as React from 'react';
import {
  BOW_STYLES,
  DECORATION_CATALOG,
  RIBBON_COLORS,
  RIBBON_STYLES,
  WRAPPING_STYLES,
  type BouquetDecorationType,
  type BowStyle,
  type RibbonFinish,
} from '../../data/wrappingCatalog';
import {
  MESSAGE_CHAR_LIMIT,
  RECIPIENT_NAME_CHAR_LIMIT,
  SENDER_NAME_CHAR_LIMIT,
} from '../../store/bouquetStore';
import GiftTagPreview from './GiftTagPreview';
import { WrappingPreview } from './WrappingPaper';

export const WrappingPanel: React.FC<{
  wrappingId: string;
  onSelect: (id: string) => void;
}> = ({ wrappingId, onSelect }) => (
  <section className="bouquet-panel p-4" aria-label="Wrapping paper">
    <h2 className="font-serif-editorial text-[22px] font-semibold text-[#741B20]">Wrapping</h2>
    <p className="mt-1 font-headline text-[14px] text-[#5A4033]">Choose the paper that holds the bouquet.</p>
    <div className="mt-3 grid grid-cols-2 gap-2">
      {WRAPPING_STYLES.map((style) => (
        <button
          key={style.id}
          type="button"
          aria-label={`Use ${style.name} wrapping`}
          aria-pressed={wrappingId === style.id}
          className={`bouquet-wrap-card rounded-[12px] border px-2 py-2 text-left ${
            wrappingId === style.id ? 'border-[#741B20] shadow-[0_6px_14px_rgba(116,27,32,0.12)]' : 'border-[#C5A16A]/70'
          }`}
          onClick={() => onSelect(style.id)}
        >
          <WrappingPreview wrappingId={style.id} />
          <span className="mt-1 block font-cormorant text-[14px] font-semibold text-[#741B20]">{style.name}</span>
        </button>
      ))}
    </div>
  </section>
);

export const RibbonPanel: React.FC<{
  ribbonStyleId: string;
  ribbonFinish: RibbonFinish;
  bowStyle: BowStyle;
  ribbonColor: string;
  ribbonWidth: number;
  onStyle: (id: string) => void;
  onFinish: (finish: RibbonFinish) => void;
  onBow: (bow: BowStyle) => void;
  onColor: (color: string) => void;
  onWidth: (width: number) => void;
}> = ({ ribbonStyleId, ribbonFinish, bowStyle, ribbonColor, ribbonWidth, onStyle, onFinish, onBow, onColor, onWidth }) => (
  <section className="bouquet-panel p-4" aria-label="Ribbon customisation">
    <h2 className="font-serif-editorial text-[22px] font-semibold text-[#741B20]">Ribbon</h2>
    <div className="mt-3 grid grid-cols-2 gap-2">
      {RIBBON_STYLES.map((style) => (
        <button
          key={style.id}
          type="button"
          className={`rounded-[8px] border px-2 py-2 font-cormorant text-[14px] font-semibold ${
            ribbonStyleId === style.id ? 'border-[#741B20] bg-[#741B20] text-[#FFF4E2]' : 'border-[#C5A16A]/80 bg-[#FFF4E2] text-[#741B20]'
          }`}
          onClick={() => {
            onStyle(style.id);
            onFinish(style.finish);
          }}
        >
          {style.name}
        </button>
      ))}
    </div>
    <div className="mt-3 flex gap-2">
      {(['satin', 'velvet'] as RibbonFinish[]).map((finish) => (
        <button
          key={finish}
          type="button"
          className={`rounded-[8px] border px-3 py-1.5 font-cormorant text-[14px] font-semibold ${
            ribbonFinish === finish ? 'border-[#741B20] bg-[#FFF4E2] text-[#741B20]' : 'border-[#C5A16A]/70 text-[#5A4033]'
          }`}
          onClick={() => onFinish(finish)}
        >
          {finish === 'satin' ? 'Satin finish' : 'Velvet finish'}
        </button>
      ))}
    </div>
    <div className="mt-3 flex flex-wrap gap-2">
      {BOW_STYLES.map((bow) => (
        <button
          key={bow.id}
          type="button"
          className={`rounded-[8px] border px-3 py-1.5 font-cormorant text-[14px] font-semibold ${
            bowStyle === bow.id ? 'border-[#741B20] text-[#741B20]' : 'border-[#C5A16A]/70 text-[#5A4033]'
          }`}
          onClick={() => onBow(bow.id)}
        >
          {bow.name}
        </button>
      ))}
    </div>
    <label className="mt-3 block">
      <span className="font-label text-[12px] font-semibold uppercase tracking-[0.16em] text-[#7A1C24]">Ribbon colour</span>
      <input
        className="mt-2 h-10 w-full cursor-pointer rounded-[8px] border border-[#C5A16A]/70 bg-[#FFF8EC]"
        type="color"
        value={ribbonColor}
        onChange={(event) => onColor(event.target.value)}
      />
    </label>
    <div className="mt-2 flex flex-wrap gap-2">
      {RIBBON_COLORS.map((color) => (
        <button
          key={color}
          type="button"
          aria-label={`Choose ribbon shade ${color}`}
          aria-pressed={ribbonColor.toUpperCase() === color.toUpperCase()}
          className="bouquet-swatch"
          style={{ backgroundColor: color }}
          onClick={() => onColor(color)}
        />
      ))}
    </div>
    <label className="mt-3 block">
      <span className="font-label text-[12px] font-semibold uppercase tracking-[0.16em] text-[#7A1C24]">Ribbon width</span>
      <input
        className="mt-2 w-full accent-[#741B20]"
        type="range"
        min="8"
        max="28"
        step="1"
        value={ribbonWidth}
        onChange={(event) => onWidth(Number(event.target.value))}
      />
    </label>
  </section>
);

export const DecorationPanel: React.FC<{
  selectedDecorationId: string | null;
  onAdd: (type: BouquetDecorationType) => void;
  onRemove: () => void;
}> = ({ selectedDecorationId, onAdd, onRemove }) => (
  <section className="bouquet-panel p-4" aria-label="Decorations">
    <h2 className="font-serif-editorial text-[22px] font-semibold text-[#741B20]">Decorations</h2>
    <p className="mt-1 font-headline text-[14px] text-[#5A4033]">Add a few finishing details, then drag them into place.</p>
    <div className="mt-3 grid grid-cols-2 gap-2">
      {DECORATION_CATALOG.map((item) => (
        <button
          key={item.type}
          type="button"
          aria-label={`Add ${item.name}`}
          className="rounded-[8px] border border-[#C5A16A]/80 bg-[#FFF4E2] px-2 py-2 font-cormorant text-[14px] font-semibold text-[#741B20]"
          onClick={() => onAdd(item.type)}
        >
          {item.name}
        </button>
      ))}
    </div>
    <button
      type="button"
      className="mt-3 w-full rounded-[8px] border border-[#741B20] px-3 py-2 font-cormorant text-[15px] font-semibold text-[#741B20] disabled:opacity-45"
      onClick={onRemove}
      disabled={!selectedDecorationId}
    >
      Remove decoration
    </button>
  </section>
);

export const PersonalisationPanel: React.FC<{
  recipientName: string;
  senderName: string;
  message: string;
  reducedMotion: boolean;
  onRecipient: (value: string) => void;
  onSender: (value: string) => void;
  onMessage: (value: string) => void;
}> = ({ recipientName, senderName, message, reducedMotion, onRecipient, onSender, onMessage }) => (
  <section className="bouquet-panel p-4" aria-label="Personalisation">
    <h2 className="font-serif-editorial text-[22px] font-semibold text-[#741B20]">Gift note</h2>
    <div className="mt-3">
      <GiftTagPreview
        recipientName={recipientName}
        senderName={senderName}
        message={message}
        reducedMotion={reducedMotion}
        variant="panel"
      />
    </div>
    <label className="mt-3 block">
      <span className="font-label text-[12px] font-semibold uppercase tracking-[0.16em] text-[#7A1C24]">Recipient name</span>
      <input
        className="mt-1 w-full rounded-[8px] border border-[#C5A16A]/70 bg-[#FFF8EC] px-3 py-2 font-serif-editorial text-[16px] text-[#3E2A20]"
        aria-label="Recipient name"
        value={recipientName}
        maxLength={RECIPIENT_NAME_CHAR_LIMIT}
        onChange={(event) => onRecipient(event.target.value)}
      />
      <span className="mt-1 block text-right font-label text-[12px] text-[#5A4033]">
        {recipientName.length} / {RECIPIENT_NAME_CHAR_LIMIT}
      </span>
    </label>
    <label className="mt-2 block">
      <span className="font-label text-[12px] font-semibold uppercase tracking-[0.16em] text-[#7A1C24]">Sender name</span>
      <input
        className="mt-1 w-full rounded-[8px] border border-[#C5A16A]/70 bg-[#FFF8EC] px-3 py-2 font-serif-editorial text-[16px] text-[#3E2A20]"
        aria-label="Sender name"
        value={senderName}
        maxLength={SENDER_NAME_CHAR_LIMIT}
        onChange={(event) => onSender(event.target.value)}
      />
      <span className="mt-1 block text-right font-label text-[12px] text-[#5A4033]">
        {senderName.length} / {SENDER_NAME_CHAR_LIMIT}
      </span>
    </label>
    <label className="mt-2 block">
      <span className="font-label text-[12px] font-semibold uppercase tracking-[0.16em] text-[#7A1C24]">Personal message</span>
      <textarea
        className="mt-1 min-h-[88px] w-full rounded-[8px] border border-[#C5A16A]/70 bg-[#FFF8EC] px-3 py-2 font-script text-[18px] text-[#3E2A20]"
        aria-label="Personal message"
        value={message}
        maxLength={MESSAGE_CHAR_LIMIT}
        onChange={(event) => onMessage(event.target.value)}
      />
      <span className="mt-1 block text-right font-label text-[12px] text-[#5A4033]">
        {message.length} / {MESSAGE_CHAR_LIMIT}
      </span>
    </label>
  </section>
);
