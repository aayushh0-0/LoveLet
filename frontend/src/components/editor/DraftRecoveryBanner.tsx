import * as React from 'react';
import { AlertTriangle, CloudUpload, FileClock, RefreshCw } from 'lucide-react';
import type { CloudLetter } from '@letters/shared';

interface DraftRecoveryBannerProps {
  mode: 'recovery' | 'conflict';
  cloudDraftCount?: number;
  conflictLetter?: CloudLetter | null;
  isBusy?: boolean;
  onSaveLocalAsNew?: () => void;
  onOpenLatestCloud?: () => void;
  onDismissRecovery?: () => void;
  onReloadCloudConflict?: () => void;
  onOverwriteConflict?: () => void;
}

const DraftRecoveryBanner: React.FC<DraftRecoveryBannerProps> = ({
  mode,
  cloudDraftCount = 0,
  conflictLetter,
  isBusy = false,
  onSaveLocalAsNew,
  onOpenLatestCloud,
  onDismissRecovery,
  onReloadCloudConflict,
  onOverwriteConflict,
}) => {
  if (mode === 'conflict') {
    return (
      <div
        role="alert"
        className="max-w-[1360px] w-full mx-auto px-gutter-md sm:px-gutter-xl pt-gutter-md"
      >
        <div className="rounded-xl border border-[#741B20]/45 bg-[#FFF4E2] px-4 py-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 max-w-2xl">
            <AlertTriangle
              className="h-4 w-4 text-[#741B20] shrink-0 mt-0.5"
              strokeWidth={1.85}
              aria-hidden="true"
            />
            <div className="space-y-0.5">
              <p className="font-label text-sm font-semibold text-[#741B20]">
                Cloud Save Conflict Detected
              </p>
              <p className="font-body text-xs sm:text-sm text-[#493126]">
                A newer version of this letter was saved elsewhere
                {conflictLetter?.updatedAt
                  ? ` (${new Date(conflictLetter.updatedAt).toLocaleString()})`
                  : ''}
                . Choose whether to load the latest cloud draft or overwrite it with your current edits.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onReloadCloudConflict && (
              <button
                type="button"
                disabled={isBusy}
                onClick={onReloadCloudConflict}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A16A] bg-[#FFFDF8] px-3.5 py-1.5 font-label text-xs font-semibold text-[#493126] hover:bg-[#F8E8D0] disabled:opacity-50"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Load Cloud Version</span>
              </button>
            )}
            {onOverwriteConflict && (
              <button
                type="button"
                disabled={isBusy}
                onClick={onOverwriteConflict}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#741B20] px-3.5 py-1.5 font-label text-xs font-semibold text-[#FFF4E2] hover:bg-[#8B2528] disabled:opacity-50"
              >
                <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Overwrite Cloud With My Edits</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="Draft recovery options"
      className="max-w-[1360px] w-full mx-auto px-gutter-md sm:px-gutter-xl pt-gutter-md"
    >
      <div className="rounded-xl border border-[#C5A16A]/75 bg-[#FFF6E6] px-4 py-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 max-w-2xl">
          <FileClock
            className="h-4 w-4 text-[#2D5A27] shrink-0 mt-0.5"
            strokeWidth={1.85}
            aria-hidden="true"
          />
          <div className="space-y-0.5">
            <p className="font-label text-sm font-semibold text-[#1F421C]">
              Local Draft Found
            </p>
            <p className="font-body text-xs sm:text-sm text-[#493126]">
              You have an unsaved local draft in this browser
              {cloudDraftCount > 0
                ? ` and ${cloudDraftCount} saved keepsake${cloudDraftCount === 1 ? '' : 's'} in your cloud box.`
                : '.'}{' '}
              Save it as a new cloud letter or open your latest cloud keepsake.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onSaveLocalAsNew && (
            <button
              type="button"
              disabled={isBusy}
              onClick={onSaveLocalAsNew}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2D5A27] border border-[#C9A86A] px-3.5 py-1.5 font-label text-xs font-semibold text-[#FFF6D0] hover:bg-[#23471E] disabled:opacity-50"
            >
              <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Local Draft to Cloud</span>
            </button>
          )}
          {cloudDraftCount > 0 && onOpenLatestCloud && (
            <button
              type="button"
              disabled={isBusy}
              onClick={onOpenLatestCloud}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A16A] bg-[#FFFDF8] px-3.5 py-1.5 font-label text-xs font-semibold text-[#493126] hover:bg-[#F8E8D0] disabled:opacity-50"
            >
              <span>Open Latest Cloud Letter</span>
            </button>
          )}
          {onDismissRecovery && (
            <button
              type="button"
              disabled={isBusy}
              onClick={onDismissRecovery}
              className="px-2.5 py-1.5 font-label text-xs text-[#756B58] underline underline-offset-4 hover:text-[#493126]"
            >
              Keep Local Only
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DraftRecoveryBanner;
