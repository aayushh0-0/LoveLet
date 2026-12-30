import BloomStem from '../BloomStem';
import type { BloomArtProps } from '../types';

export default function RanunculusBloom({ uid }: BloomArtProps) {
  return (
    <svg viewBox="0 0 80 140" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${uid}-layer`} cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#ffe0b8" />
          <stop offset="55%" stopColor="#f0a15a" />
          <stop offset="100%" stopColor="#c45d3a" />
        </radialGradient>
      </defs>
      <BloomStem uid={uid} />
      <circle cx="40" cy="46" r="22" fill={`url(#${uid}-layer)`} />
      <circle cx="40" cy="46" r="17" fill="#f3b56e" />
      <circle cx="40" cy="46" r="12.5" fill="#f6c98a" />
      <circle cx="40" cy="46" r="8" fill="#f8d7a4" />
      <circle cx="40" cy="46" r="4" fill="#e8a24a" />
      <path d="M28 40 C34 34 46 34 52 40" fill="none" stroke="#ffe7c8" strokeWidth="1.2" />
      <path d="M30 52 C36 56 44 56 50 52" fill="none" stroke="#c96a3c" strokeWidth="1" />
    </svg>
  );
}
