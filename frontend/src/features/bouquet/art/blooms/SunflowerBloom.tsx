import BloomStem from '../BloomStem';
import type { BloomArtProps } from '../types';

export default function SunflowerBloom({ uid }: BloomArtProps) {
  return (
    <svg viewBox="0 0 80 140" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${uid}-ray`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffe58a" />
          <stop offset="100%" stopColor="#e0a21a" />
        </linearGradient>
        <radialGradient id={`${uid}-disk`} cx="45%" cy="40%" r="65%">
          <stop offset="0%" stopColor="#8a5a28" />
          <stop offset="70%" stopColor="#5a3518" />
          <stop offset="100%" stopColor="#3a2210" />
        </radialGradient>
      </defs>
      <BloomStem uid={uid} lean={-1} />
      {Array.from({ length: 14 }, (_, index) => index * (360 / 14)).map((angle) => (
        <ellipse
          key={angle}
          cx="40"
          cy="22"
          rx="5"
          ry="17"
          fill={`url(#${uid}-ray)`}
          transform={`rotate(${angle} 40 46)`}
        />
      ))}
      <circle cx="40" cy="46" r="13" fill={`url(#${uid}-disk)`} />
      <circle cx="36" cy="43" r="1.2" fill="#c9a15a" />
      <circle cx="43" cy="45" r="1.1" fill="#c9a15a" />
      <circle cx="39" cy="50" r="1.2" fill="#c9a15a" />
    </svg>
  );
}
