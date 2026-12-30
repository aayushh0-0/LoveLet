import BloomStem from '../BloomStem';
import type { BloomArtProps } from '../types';

export default function LilyBloom({ uid }: BloomArtProps) {
  return (
    <svg viewBox="0 0 80 140" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${uid}-tepal`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffdf8" />
          <stop offset="70%" stopColor="#f3efe4" />
          <stop offset="100%" stopColor="#d9cfc0" />
        </linearGradient>
      </defs>
      <BloomStem uid={uid} />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path
          key={angle}
          d="M40 46 C34 34 36 16 40 10 C44 16 46 34 40 46Z"
          fill={`url(#${uid}-tepal)`}
          stroke="#cbbba8"
          strokeWidth="0.6"
          transform={`rotate(${angle} 40 46)`}
        />
      ))}
      <circle cx="40" cy="46" r="5" fill="#f0d48a" />
      <path d="M40 46 L40 34" stroke="#d9783a" strokeWidth="1.2" />
      <path d="M40 46 L34 36" stroke="#d9783a" strokeWidth="1.2" />
      <path d="M40 46 L46 36" stroke="#d9783a" strokeWidth="1.2" />
      <circle cx="40" cy="33" r="1.5" fill="#c45a28" />
      <circle cx="33.5" cy="35.5" r="1.5" fill="#c45a28" />
      <circle cx="46.5" cy="35.5" r="1.5" fill="#c45a28" />
    </svg>
  );
}
