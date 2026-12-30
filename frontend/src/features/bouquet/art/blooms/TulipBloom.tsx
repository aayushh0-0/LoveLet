import BloomStem from '../BloomStem';
import type { BloomArtProps } from '../types';

export default function TulipBloom({ uid }: BloomArtProps) {
  return (
    <svg viewBox="0 0 80 140" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${uid}-cup`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffd0dc" />
          <stop offset="55%" stopColor="#ef6f92" />
          <stop offset="100%" stopColor="#b83d62" />
        </linearGradient>
      </defs>
      <BloomStem uid={uid} />
      <path d="M24 68 C18 50 24 28 40 22 C56 28 62 50 56 68 C50 78 30 78 24 68Z" fill={`url(#${uid}-cup)`} />
      <path d="M40 24 C32 38 30 56 34 72" fill="#f7a8be" />
      <path d="M40 24 C48 38 50 56 46 72" fill="#d45378" />
      <path d="M40 24 C36 40 36 58 40 74 C44 58 44 40 40 24Z" fill="#ffd7e2" />
      <path d="M28 46 C34 40 46 40 52 46" fill="none" stroke="#ffc2d2" strokeWidth="1.1" />
    </svg>
  );
}
