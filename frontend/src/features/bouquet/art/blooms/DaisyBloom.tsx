import BloomStem from '../BloomStem';
import type { BloomArtProps } from '../types';

export default function DaisyBloom({ uid }: BloomArtProps) {
  return (
    <svg viewBox="0 0 80 140" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${uid}-ray`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#efe6d8" />
        </linearGradient>
      </defs>
      <BloomStem uid={uid} lean={1} />
      {Array.from({ length: 12 }, (_, index) => index * 30).map((angle) => (
        <ellipse
          key={angle}
          cx="40"
          cy="28"
          rx="4.4"
          ry="14"
          fill={`url(#${uid}-ray)`}
          stroke="#d8cbb8"
          strokeWidth="0.4"
          transform={`rotate(${angle} 40 46)`}
        />
      ))}
      <circle cx="40" cy="46" r="8.5" fill="#f0c43a" />
      <circle cx="40" cy="46" r="4.5" fill="#d9a01e" />
    </svg>
  );
}
