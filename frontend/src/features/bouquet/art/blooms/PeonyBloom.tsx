import BloomStem from '../BloomStem';
import type { BloomArtProps } from '../types';

export default function PeonyBloom({ uid }: BloomArtProps) {
  return (
    <svg viewBox="0 0 80 140" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${uid}-outer`} cx="40%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffe3ea" />
          <stop offset="55%" stopColor="#f0a0b4" />
          <stop offset="100%" stopColor="#c45d78" />
        </radialGradient>
        <radialGradient id={`${uid}-inner`} cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#fff1e4" />
          <stop offset="100%" stopColor="#e8899c" />
        </radialGradient>
      </defs>
      <BloomStem uid={uid} />
      <ellipse cx="26" cy="50" rx="14" ry="16" fill={`url(#${uid}-outer)`} />
      <ellipse cx="54" cy="50" rx="14" ry="16" fill={`url(#${uid}-outer)`} />
      <ellipse cx="40" cy="32" rx="16" ry="15" fill={`url(#${uid}-outer)`} />
      <ellipse cx="40" cy="62" rx="16" ry="12" fill={`url(#${uid}-outer)`} />
      <ellipse cx="32" cy="44" rx="11" ry="12" fill={`url(#${uid}-inner)`} />
      <ellipse cx="48" cy="44" rx="11" ry="12" fill={`url(#${uid}-inner)`} />
      <ellipse cx="40" cy="48" rx="9" ry="8" fill="#f6c3b0" />
      <circle cx="40" cy="48" r="3.2" fill="#e0a15a" />
      <path d="M28 40 C34 36 46 36 52 40" fill="none" stroke="#ffe8ee" strokeWidth="1.2" />
    </svg>
  );
}
