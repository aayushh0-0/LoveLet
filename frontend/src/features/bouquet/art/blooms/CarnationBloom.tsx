import BloomStem from '../BloomStem';
import type { BloomArtProps } from '../types';

export default function CarnationBloom({ uid }: BloomArtProps) {
  return (
    <svg viewBox="0 0 80 140" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`${uid}-bloom`} cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffd5d8" />
          <stop offset="60%" stopColor="#e56b78" />
          <stop offset="100%" stopColor="#a33848" />
        </radialGradient>
      </defs>
      <BloomStem uid={uid} lean={1} />
      {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((angle) => (
        <path
          key={angle}
          d="M40 46 C34 34 36 22 40 16 C44 22 46 34 40 46Z"
          fill={`url(#${uid}-bloom)`}
          transform={`rotate(${angle} 40 46)`}
        />
      ))}
      <circle cx="40" cy="46" r="10" fill="#f3a0a8" />
      <circle cx="40" cy="46" r="5" fill="#c94b5a" />
      <path d="M33 42 C36 40 44 40 47 42" fill="none" stroke="#ffe4e6" strokeWidth="1" />
    </svg>
  );
}
