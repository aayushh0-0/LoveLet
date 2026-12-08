import * as React from 'react';

interface EnvelopeSkeletonGridProps {
  viewMode?: 'grid' | 'list';
}

const EnvelopeSkeletonGrid: React.FC<EnvelopeSkeletonGridProps> = ({ viewMode = 'grid' }) => {
  if (viewMode === 'list') {
    return (
      <div role="status" aria-label="Loading saved letters" className="grid grid-cols-1 gap-4">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="flex items-center justify-between gap-4 rounded-xl border border-[#C9A86A]/45 bg-[#FBF2E1]/70 px-5 py-4 animate-pulse"
          >
            <div className="flex items-center gap-4 flex-1">
              <div className="w-20 h-14 rounded-md bg-[#C9A86A]/25 shrink-0" />
              <div className="space-y-2 flex-1 max-w-xs">
                <div className="h-5 w-3/4 rounded bg-[#C9A86A]/30" />
                <div className="h-3.5 w-1/2 rounded bg-[#C9A86A]/20" />
              </div>
            </div>
            <div className="h-7 w-7 rounded-full bg-[#C9A86A]/25" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label="Loading saved letters"
      className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 sm:gap-x-7 gap-y-8"
    >
      {[1, 2, 3, 4].map((idx) => (
        <div key={idx} className="flex flex-col animate-pulse pt-3">
          <div className="mx-auto w-[84%] h-20 rounded-t-[6px] border border-[#C9A86A]/40 bg-[#FDF7E8]/80" />
          <div className="-mt-8 w-full h-[108px] rounded-[4px] bg-[#C9A86A]/25 border border-[#C9A86A]/40 relative flex items-center justify-center">
            <div className="h-9 w-9 rounded-full bg-[#C9A86A]/40" />
          </div>
          <div className="mt-2.5 flex items-center justify-between px-1">
            <div className="h-3 w-28 rounded bg-[#C9A86A]/25" />
            <div className="h-5 w-5 rounded-full bg-[#C9A86A]/25" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default EnvelopeSkeletonGrid;
