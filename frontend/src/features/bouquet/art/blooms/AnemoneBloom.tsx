import BloomStem from '../BloomStem';
import type { BloomArtProps } from '../types';

export default function AnemoneBloom({ uid }: BloomArtProps) {
  return (
    <svg viewBox="0 0 80 140" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${uid}-petal`} cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#f4f0ea" />
          <stop offset="100%" stopColor="#d9cfc4" />
        </radialGradient>
      </defs>
      <BloomStem uid={uid} lean={-1} />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <ellipse
          key={angle}
          cx="40"
          cy="30"
          rx="9"
          ry="16"
          fill={`url(#${uid}-petal)`}
          transform={`rotate(${angle} 40 46)`}
        />
      ))}
      <circle cx="40" cy="46" r="9" fill="#1c2433" />
      <circle cx="40" cy="46" r="5.5" fill="#2c3d6b" />
      <circle cx="38" cy="44" r="1.3" fill="#d7c27a" />
      <circle cx="43" cy="47" r="1.1" fill="#d7c27a" />
    </svg>
  );
}
