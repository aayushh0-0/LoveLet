import * as React from 'react';
import {
  BookmarkCheck,
  CloudCheck,
  CloudUpload,
  MailCheck,
  PenLine,
  Redo2,
  Undo2,
} from 'lucide-react';

interface StudioHeaderProps {
  isDirty: boolean;
  formattedSavedTime: string | null;
  canUndo: boolean;
  canRedo: boolean;
  canContinueEnvelope: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onSaveDraft: () => void;
  onSaveToCloud: () => void;
  onContinueToEnvelope: () => void;
}

const StudioHeader: React.FC<StudioHeaderProps> = ({
  isDirty,
  formattedSavedTime,
  canUndo,
  canRedo,
  canContinueEnvelope,
  onUndo,
  onRedo,
  onSaveDraft,
  onSaveToCloud,
  onContinueToEnvelope,
}) => {
  return (
    <div
      role="region"
      aria-label="Editor actions toolbar"
      className="max-w-[1360px] w-full mx-auto px-gutter-md sm:px-gutter-xl pt-3 sm:pt-4"
    >
      <div className="rounded-2xl lg:rounded-full border border-[#C5A16A]/55 bg-[#FFF6E6] px-4 sm:px-5 py-2.5 shadow-sm flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Saved Status Indicator */}
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            id="save-status"
            aria-live="polite"
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-label-sm border transition-colors ${
              isDirty
                ? 'bg-[#FFEFD6] border-[#C5A16A]/70 text-[#412D00]'
                : 'bg-[#D8E3D1] border-[#2D5A27]/20 text-[#2D5A27]'
            }`}
          >
            {isDirty ? (
              <PenLine className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
            ) : (
              <CloudCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
            )}
            <span>
              {isDirty
                ? 'Unsaved edits'
                : formattedSavedTime
                  ? `Saved ${formattedSavedTime}`
                  : 'Draft saved'}
            </span>
          </span>

          <span className="hidden md:inline font-label text-label-sm text-[#493126]/70">
            Auto-saves locally as you write
          </span>
        </div>

        {/* Right: History + Save + Envelope Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Undo / Redo */}
          <div className="inline-flex items-center gap-1.5" role="group" aria-label="History controls">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo last edit"
              title="Undo (Cmd/Ctrl+Z)"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C5A16A]/65 bg-[#FFFDF8] text-[#493126] transition-colors hover:bg-[#F8E8D0] hover:border-[#741B20]/45 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/40"
            >
              <Undo2 className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="Redo edit"
              title="Redo (Cmd/Ctrl+Shift+Z)"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C5A16A]/65 bg-[#FFFDF8] text-[#493126] transition-colors hover:bg-[#F8E8D0] hover:border-[#741B20]/45 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/40"
            >
              <Redo2 className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            </button>
          </div>

          {/* Save Keepsake (local) */}
          <button
            type="button"
            id="btn-save-draft"
            onClick={onSaveDraft}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#C5A16A] bg-[#FFFDF8] px-4 py-2 font-label text-label-sm sm:text-[13px] font-semibold text-[#493126] transition-colors hover:bg-[#F8E8D0] hover:border-[#741B20]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/40"
          >
            <BookmarkCheck className="h-4 w-4 text-[#741B20]" strokeWidth={1.85} aria-hidden="true" />
            <span>Save Keepsake</span>
          </button>

          {/* Save to Cloud (Auth gate) */}
          <button
            type="button"
            onClick={onSaveToCloud}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#C5A16A]/70 bg-[#F8E8D0]/85 px-4 py-2 font-label text-label-sm sm:text-[13px] font-semibold text-[#493126] transition-colors hover:bg-[#EFE0C2] hover:border-[#741B20]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/40"
          >
            <CloudUpload className="h-4 w-4 text-[#2D5A27]" strokeWidth={1.85} aria-hidden="true" />
            <span>Save to Cloud</span>
          </button>

          {/* Continue to Envelope */}
          <button
            type="button"
            id="btn-continue-envelope-top"
            disabled={!canContinueEnvelope}
            onClick={onContinueToEnvelope}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#741B20] px-5 py-2 font-label text-label-sm sm:text-[13px] font-semibold text-[#FFF4E2] shadow-sm transition-colors hover:bg-[#8B2528] disabled:opacity-45 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF6E6]"
          >
            <MailCheck className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
            <span>Continue to Envelope</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudioHeader;
