import BloomStem from '../BloomStem';
import type { BloomArtProps } from '../types';

export default function CamelliaBloom({ uid }: BloomArtProps) {
  return (
    <svg viewBox="0 0 80 140" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${uid}-petal`} cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffd0d6" />
          <stop offset="55%" stopColor="#e25b6e" />
          <stop offset="100%" stopColor="#9d2f45" />
        </radialGradient>
      </defs>
      <BloomStem uid={uid} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <ellipse
          key={angle}
          cx="40"
          cy="30"
          rx="10"
          ry="15"
          fill={`url(#${uid}-petal)`}
          transform={`rotate(${angle} 40 46)`}
        />
      ))}
      <circle cx="40" cy="46" r="9" fill="#f0b0b8" />
      <circle cx="40" cy="46" r="4.5" fill="#f0d27a" />
      <circle cx="38" cy="45" r="1" fill="#c9842a" />
      <circle cx="42" cy="47" r="1" fill="#c9842a" />
    </svg>
  );
}
