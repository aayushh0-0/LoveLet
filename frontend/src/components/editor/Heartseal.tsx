import * as React from 'react';
import { Flower2, RotateCw, Sparkles } from 'lucide-react';
import type { TemplateId } from '@letters/shared';
import { useReducedMotion } from '../../hooks/useMedia';

export type HeartsealStage = 'ready' | 'sealed' | 'flipped';

interface HeartsealProps {
  recipientName: string;
  templateId: TemplateId;
  templateName: string;
  pageCount: number;
  waxSealColor: string;
}

const Heartseal: React.FC<HeartsealProps> = React.memo(({
  recipientName,
  templateId,
  templateName,
  pageCount,
  waxSealColor,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = React.useState<HeartsealStage>('ready');
  const [isPressing, setIsPressing] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const displayRecipient = recipientName.trim() || 'Dear Friend';
  const isApology = templateId === 'apology';
  const isSealed = stage === 'sealed' || stage === 'flipped';
  const isFlipped = stage === 'flipped';

  const shortDateLabel = React.useMemo(() => {
    try {
      return new Date()
        .toLocaleDateString('en-US', { month: 'short', day: '2-digit' })
        .toUpperCase();
    } catch {
      return 'DEC 07';
    }
  }, []);

  const handleActivate = () => {
    if (isPressing) return;

    if (stage === 'ready') {
      if (prefersReducedMotion) {
        setStage('sealed');
        return;
      }
      setIsPressing(true);
      timerRef.current = window.setTimeout(() => {
        setIsPressing(false);
        setStage('sealed');
        timerRef.current = null;
      }, 160);
    } else if (stage === 'sealed') {
      setStage('flipped');
    } else {
      setStage('sealed');
    }
  };

  const hintText =
    stage === 'ready'
      ? 'Click stamp to seal with postmark • Click again for secret note'
      : stage === 'sealed'
        ? 'Sealed with love! Click stamp to flip & reveal secret note'
        : 'Click stamp again to return to the front';

  return (
    <div className="flex flex-col gap-2.5">
      {/* Header Row: Title + Live State Status Pill */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full border border-black/15 shrink-0"
            style={{ backgroundColor: waxSealColor }}
            aria-hidden="true"
          />
          <h2 className="font-label text-[12px] font-bold uppercase tracking-wider text-[#3C3325]">
            The Heartseal
          </h2>
        </div>

        <span
          id="heartseal-status-badge"
          aria-live="polite"
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-label text-[10px] font-bold tracking-wider transition-colors ${
            isSealed
              ? 'bg-[#D8E3D1] border-[#2D5A27]/25 text-[#2D5A27]'
              : 'bg-[#FFFDF8] border-[#C9A86A]/70 text-[#76242B]'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isSealed ? 'bg-[#2D5A27]' : 'bg-[#C9A86A]'
            }`}
          />
          <span>{isSealed ? 'SEALED WITH LOVE' : 'READY TO SEND'}</span>
        </span>
      </div>

      {/* Interactive 3D Flip Scalloped Postage Stamp (CSS Grid stacked faces, zero excess whitespace) */}
      <div className="flip-perspective">
        <button
          type="button"
          id="heartseal-stamp-button"
          data-stage={stage}
          data-template-variation={templateId}
          aria-pressed={isSealed}
          aria-label={`The Heartseal postage stamp for ${displayRecipient}. Status: ${
            isFlipped
              ? 'Showing secret note on reverse side. Activate to return to front.'
              : isSealed
                ? 'Sealed with love. Activate to flip and reveal secret note.'
                : 'Ready to send. Activate to seal with postal cancellation.'
          }`}
          onClick={handleActivate}
          onPointerDown={() => {
            if (stage === 'ready' && !prefersReducedMotion) setIsPressing(true);
          }}
          onPointerUp={() => setIsPressing(false)}
          onPointerLeave={() => setIsPressing(false)}
          className={`heartseal-interactive block w-full text-left cursor-pointer select-none rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#76242B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF6E6] ${
            isPressing ? 'is-pressing' : ''
          }`}
        >
          <div className={`flip-inner ${isFlipped ? 'is-flipped' : ''}`}>
            {/* FRONT FACE: Rectangular Scalloped Ornate Heart Stamp */}
            <div
              className={`flip-face relative stamp-perforated rounded-[6px] p-2.5 ${
                isApology ? 'bg-[#EFF3EA]' : ''
              }`}
            >
              <div
                className={`relative h-full border-[1.5px] p-2.5 flex flex-col justify-between transition-colors ${
                  isApology
                    ? 'border-[#657451] bg-[#F4F7F1]/90'
                    : 'border-[#76242B] bg-[#FFF7E8]/85'
                }`}
              >
                {/* Top Postal Branding & Denomination */}
                <div
                  className={`flex items-center justify-between text-[9px] font-label font-bold tracking-[0.16em] ${
                    isApology ? 'text-[#495639]' : 'text-[#76242B]'
                  }`}
                >
                  <span>AESTHETIC LETTERS</span>
                  <span>ONE HEART</span>
                </div>

                {/* Ornate Burgundy Heart Postage Stamp Artwork + Postal Cancellation */}
                <div className="relative flex flex-col items-center justify-center py-1.5">
                  <div className="relative w-32 sm:w-36 aspect-[670/781] flex items-center justify-center">
                    <img
                      src="/assets/editor/heartseal-stamp.png"
                      alt="Ornate burgundy heart vintage postage stamp"
                      className="w-full h-full object-contain drop-shadow-[0_3px_8px_rgba(73,49,38,0.18)]"
                    />
                  </div>

                  {/* Template Variation Pill */}
                  <span
                    className={`inline-flex items-center gap-1 font-label text-[10px] font-semibold px-2.5 py-0.5 rounded-full mt-1.5 ${
                      isApology
                        ? 'text-[#2D5A27] bg-[#D8E3D1]/90'
                        : 'text-[#76242B] bg-[#FFD9E5]/85'
                    }`}
                  >
                    {isApology ? (
                      <Flower2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                    ) : (
                      <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {isApology ? 'Apology · Gentle Grace' : 'Birthday Surprise Edition'}
                    </span>
                  </span>

                  {/* Postal Cancellation Overlay (Shown when Pressed/Sealed) */}
                  {(isSealed || isPressing) && (
                    <svg
                      id="heartseal-cancel-mark"
                      viewBox="0 0 220 120"
                      className="animate-cancel pointer-events-none absolute inset-0 w-full h-full z-20"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle
                        cx="58"
                        cy="56"
                        r="33"
                        stroke="#493126"
                        strokeWidth="1.7"
                        strokeOpacity="0.8"
                        strokeDasharray="3 1"
                      />
                      <circle
                        cx="58"
                        cy="56"
                        r="24"
                        stroke="#493126"
                        strokeWidth="1"
                        strokeOpacity="0.65"
                      />
                      <text
                        x="58"
                        y="49"
                        textAnchor="middle"
                        fill="#493126"
                        fontSize="6.5"
                        fontWeight="bold"
                        opacity="0.85"
                      >
                        AESTHETIC
                      </text>
                      <text
                        x="58"
                        y="59"
                        textAnchor="middle"
                        fill="#76242B"
                        fontSize="7"
                        fontWeight="bold"
                      >
                        {shortDateLabel} ♡
                      </text>
                      <text
                        x="58"
                        y="68"
                        textAnchor="middle"
                        fill="#493126"
                        fontSize="6"
                        opacity="0.85"
                      >
                        SEALED
                      </text>
                      <path
                        d="M89 39C115 31 139 47 165 39C185 33 199 39 215 39"
                        stroke="#493126"
                        strokeWidth="1.4"
                        strokeOpacity="0.72"
                      />
                      <path
                        d="M89 50C115 42 139 58 165 50C185 44 199 50 215 50"
                        stroke="#493126"
                        strokeWidth="1.4"
                        strokeOpacity="0.72"
                      />
                      <path
                        d="M89 61C115 53 139 69 165 61C185 55 199 61 215 61"
                        stroke="#493126"
                        strokeWidth="1.4"
                        strokeOpacity="0.72"
                      />
                      <path
                        d="M89 72C115 64 139 80 165 72C185 66 199 72 215 72"
                        stroke="#493126"
                        strokeWidth="1.4"
                        strokeOpacity="0.72"
                      />
                    </svg>
                  )}
                </div>

                {/* Dedication & Recipient Name */}
                <div className="border-t border-[#C9A86A]/60 pt-1.5 mt-1 text-center">
                  <p className="font-label text-[9px] font-bold tracking-[0.2em] text-[#3C3325]/70 uppercase">
                    ESPECIALLY FOR YOU
                  </p>
                  <p
                    id="envelope-recipient"
                    className="font-script text-[22px] text-[#76242B] leading-tight truncate px-1"
                  >
                    {displayRecipient}
                  </p>
                  <p className="font-label text-[10px] text-[#3C3325]/75 mt-0.5">
                    {pageCount} {pageCount === 1 ? 'page' : 'pages'} · {templateName}
                  </p>
                </div>
              </div>
            </div>

            {/* BACK FACE: Reverse Side / Secret Message (3D Flipped, exact same grid cell footprint) */}
            <div className="flip-face flip-back stamp-perforated rounded-[6px] p-2.5 flex flex-col">
              <div
                className={`w-full h-full flex-1 border-[1.5px] p-5 flex flex-col items-center justify-center text-center gap-3 ${
                  isApology
                    ? 'border-[#657451] bg-[#F4F7F1]'
                    : 'border-[#C9A86A] bg-[#FFF4E2]'
                }`}
              >
                <div className="flex items-center gap-2 text-[#C9A86A]" aria-hidden="true">
                  <span className="h-px w-7 bg-[#C9A86A]/65" />
                  <Flower2
                    className={`h-5 w-5 ${isApology ? 'text-[#2D5A27]' : 'text-[#76242B]'}`}
                  />
                  <span className="h-px w-7 bg-[#C9A86A]/65" />
                </div>

                <p className="font-script text-[28px] text-[#76242B] leading-snug">
                  For you, with love ♡
                </p>

                <p className="font-headline italic text-[16px] text-[#3C3325] leading-relaxed max-w-[215px]">
                  A little piece of my heart, sent especially to you.
                </p>

                <div className="h-px w-24 bg-[#C9A86A]/70 my-0.5" />

                <p className="font-label text-[9px] font-bold tracking-[0.18em] text-[#3C3325]/75 uppercase">
                  AESTHETIC LETTERS · MADE WITH LOVE
                </p>
              </div>
            </div>
          </div>
        </button>
      </div>

      {/* Subtle Interaction Cue */}
      <p
        id="heartseal-helper-hint"
        className="flex items-center justify-center gap-1.5 text-center font-label text-[11px] text-[#3C3325]/75"
      >
        <RotateCw className="h-3 w-3 shrink-0 text-[#76242B]/70" aria-hidden="true" />
        <span>{hintText}</span>
      </p>
    </div>
  );
});

Heartseal.displayName = 'Heartseal';

export default Heartseal;
