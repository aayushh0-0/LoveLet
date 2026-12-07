import * as React from 'react';
import { MailCheck, Send } from 'lucide-react';
import type { TemplateId } from '@letters/shared';
import Heartseal from './Heartseal';

interface EnvelopePreviewCardProps {
  recipientName: string;
  pageCount: number;
  templateId?: TemplateId;
  templateName: string;
  waxSealColor: string;
  envelopeColor?: string;
  canContinue: boolean;
  onContinueToEnvelope: () => void;
  onPublishLetter: () => void;
}

const EnvelopePreviewCard: React.FC<EnvelopePreviewCardProps> = ({
  recipientName,
  pageCount,
  templateId,
  templateName,
  waxSealColor,
  canContinue,
  onContinueToEnvelope,
  onPublishLetter,
}) => {
  const resolvedTemplateId: TemplateId =
    templateId ?? (templateName.toLowerCase().includes('apology') ? 'apology' : 'birthday');

  return (
    <article
      data-component-id="card-action"
      className="rounded-2xl border border-[#C5A16A]/55 bg-[#FFF6E6] p-4 sm:p-5 flex flex-col gap-3.5 shadow-sm"
    >
      <Heartseal
        recipientName={recipientName}
        templateId={resolvedTemplateId}
        templateName={templateName}
        pageCount={pageCount}
        waxSealColor={waxSealColor}
      />

      <footer className="flex flex-col gap-2.5 pt-1">
        <button
          type="button"
          id="btn-continue-envelope-card"
          disabled={!canContinue}
          onClick={onContinueToEnvelope}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#741B20] px-5 py-2.5 font-label text-[13px] font-semibold text-[#FFF4E2] shadow-sm transition-all hover:bg-[#8B2528] active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/45 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF6E6]"
        >
          <MailCheck className="h-4 w-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
          <span>Continue to Envelope</span>
        </button>

        <button
          type="button"
          disabled={!canContinue}
          onClick={onPublishLetter}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#C5A16A] bg-[#FFFDF8] px-5 py-2 font-label text-[13px] font-semibold text-[#493126] transition-all hover:bg-[#F8E8D0] hover:border-[#741B20]/50 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A16A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF6E6]"
        >
          <Send className="h-3.5 w-3.5 shrink-0 text-[#741B20]" strokeWidth={1.85} aria-hidden="true" />
          <span>Publish Letter</span>
        </button>
      </footer>
    </article>
  );
};

export default EnvelopePreviewCard;
