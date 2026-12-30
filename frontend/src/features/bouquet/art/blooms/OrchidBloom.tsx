import BloomStem from '../BloomStem';
import type { BloomArtProps } from '../types';

export default function OrchidBloom({ uid }: BloomArtProps) {
  return (
    <svg viewBox="0 0 80 140" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${uid}-petal`} cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#f7e7ff" />
          <stop offset="55%" stopColor="#d7a6ef" />
          <stop offset="100%" stopColor="#9a5fbf" />
        </radialGradient>
        <radialGradient id={`${uid}-lip`} cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#ffe7a8" />
          <stop offset="45%" stopColor="#f0b35a" />
          <stop offset="100%" stopColor="#c45d7a" />
        </radialGradient>
      </defs>
      <BloomStem uid={uid} lean={-1} />
      <ellipse cx="24" cy="46" rx="13" ry="18" fill={`url(#${uid}-petal)`} transform="rotate(-28 24 46)" />
      <ellipse cx="56" cy="46" rx="13" ry="18" fill={`url(#${uid}-petal)`} transform="rotate(28 56 46)" />
      <ellipse cx="40" cy="28" rx="12" ry="16" fill={`url(#${uid}-petal)`} />
      <path d="M28 50 C32 62 48 62 52 50 C50 68 30 68 28 50Z" fill={`url(#${uid}-lip)`} />
      <circle cx="40" cy="46" r="4.2" fill="#f4d27a" />
      <circle cx="40" cy="46" r="1.8" fill="#7a3d4d" />
      <path d="M34 36 C38 40 42 40 46 36" fill="none" stroke="#f8e9ff" strokeWidth="1.1" />
    </svg>
  );
}
