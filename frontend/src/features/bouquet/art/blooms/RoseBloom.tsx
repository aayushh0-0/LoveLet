import BloomStem from '../BloomStem';
import type { BloomArtProps } from '../types';

export default function RoseBloom({ uid }: BloomArtProps) {
  return (
    <svg viewBox="0 0 80 140" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${uid}-rose`} cx="40%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ff9a96" />
          <stop offset="45%" stopColor="#d1263a" />
          <stop offset="100%" stopColor="#7d1424" />
        </radialGradient>
      </defs>
      <BloomStem uid={uid} lean={-1} />
      <ellipse cx="40" cy="48" rx="22" ry="20" fill={`url(#${uid}-rose)`} />
      <path d="M22 50 C24 28 56 28 58 50 C50 36 30 36 22 50Z" fill="#b91d32" />
      <path d="M26 52 C30 34 50 34 54 52 C48 42 32 42 26 52Z" fill="#e44555" />
      <path d="M30 52 C34 40 46 40 50 52 C46 45 34 45 30 52Z" fill="#f06a72" />
      <path d="M34 52 C37 46 43 46 46 52 C43 49 37 49 34 52Z" fill="#ffb0b4" />
      <path d="M28 44 C34 38 46 38 52 44" fill="none" stroke="#ffc4c6" strokeWidth="1.2" />
      <path d="M32 56 C36 60 44 60 48 56" fill="none" stroke="#7d1424" strokeWidth="1" />
    </svg>
  );
}
