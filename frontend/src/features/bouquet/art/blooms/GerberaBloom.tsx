import BloomStem from '../BloomStem';
import type { BloomArtProps } from '../types';

export default function GerberaBloom({ uid }: BloomArtProps) {
  return (
    <svg viewBox="0 0 80 140" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${uid}-ray`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffd0ea" />
          <stop offset="100%" stopColor="#e23d8a" />
        </linearGradient>
      </defs>
      <BloomStem uid={uid} lean={1} />
      {Array.from({ length: 16 }, (_, index) => index * 22.5).map((angle) => (
        <ellipse
          key={angle}
          cx="40"
          cy="24"
          rx="4.2"
          ry="16"
          fill={`url(#${uid}-ray)`}
          transform={`rotate(${angle} 40 46)`}
        />
      ))}
      <circle cx="40" cy="46" r="11" fill="#f0c14a" />
      <circle cx="40" cy="46" r="7" fill="#c9842a" />
      <circle cx="40" cy="46" r="3.4" fill="#7a4a1c" />
    </svg>
  );
}
