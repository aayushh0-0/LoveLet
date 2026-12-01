import * as React from 'react';

const CherryBlossomLeft = React.memo(({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 140 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="petalGradientLeft" cx="0%" cy="0%" r="70%" fx="20%" fy="20%">
        <stop offset="0%" stopColor="#F4BCC9" />
        <stop offset="100%" stopColor="#EFA3B5" />
      </radialGradient>
    </defs>

    {/* Main curved branch */}
    <path
      d="M 5 95 C 25 82 55 65 75 68 C 95 71 125 85 135 88"
      stroke="#4D5A3A"
      strokeWidth="2.2"
      strokeLinecap="round"
    />

    {/* Secondary stems */}
    <path
      d="M 35 70 C 30 55 45 40 35 25"
      stroke="#4D5A3A"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M 75 68 C 80 52 95 38 115 32"
      stroke="#4D5A3A"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M 20 88 C 15 75 10 70 8 60"
      stroke="#4D5A3A"
      strokeWidth="1.2"
      strokeLinecap="round"
    />

    {/* Sage green leaves */}
    <path
      d="M 30 21 Q 22 15 18 24 Q 25 30 30 21 Z"
      fill="#77865A"
      opacity="0.9"
    />
    <path
      d="M 105 29 Q 114 23 118 32 Q 111 38 105 29 Z"
      fill="#77865A"
      opacity="0.9"
    />
    <path
      d="M 58 47 Q 51 39 47 45 Q 54 53 58 47 Z"
      fill="#77865A"
      opacity="0.85"
    />
    <path
      d="M 92 64 Q 86 56 82 62 Q 89 70 92 64 Z"
      fill="#77865A"
      opacity="0.85"
    />
    <path
      d="M 14 57 Q 8 49 4 55 Q 11 61 14 57 Z"
      fill="#77865A"
      opacity="0.8"
    />

    {/* Five-petal cherry blossoms - individual petal shapes */}
    <g transform="translate(38, 32)">
      <path d="M 0 -9 C -3 -13 -9 -11 -10 -6 C -11 -1 -7 3 -3 3 C 1 3 5 -1 4 -6 C 4 -11 -2 -13 0 -9 Z" fill="url(#petalGradientLeft)" opacity="0.95" />
      <circle r="2" fill="#C49A48" />
    </g>
    <g transform="translate(70, 58)">
      <path d="M 0 -8 C -2.5 -11.5 -7.5 -10 -8 -5.5 C -8.5 -1 -6 1 -4 1 C -0.5 1 2 -1 1.5 -5.5 C 1 -10 -1.5 -11.5 0 -8 Z" fill="#F4BCC9" opacity="0.9" />
      <circle r="1.5" fill="#C49A48" opacity="0.9" />
    </g>
    <g transform="translate(108, 36)">
      <path d="M 0 -7 C -2 -9.5 -6.5 -8.5 -7 -5 C -7.5 -0.5 -5.2 0 -3.5 0 C -1.8 0 0.5 -0.5 0 -5 C 0 -8.5 -2 -9.5 0 -7 Z" fill="#EFA3B5" opacity="0.85" />
      <circle r="1.2" fill="#C49A48" opacity="0.85" />
    </g>

    {/* Buds */}
    <circle cx="14" cy="68" r="3" fill="#EFA3B5" opacity="0.95" />
    <circle cx="6" cy="58" r="2.5" fill="#C49A48" opacity="0.9" />
    <circle cx="120" cy="82" r="3" fill="#F4BCC9" opacity="0.9" />
    <circle cx="88" cy="44" r="2.5" fill="#EFA3B5" opacity="0.85" />
  </svg>
));

CherryBlossomLeft.displayName = 'CherryBlossomLeft';
export default CherryBlossomLeft;
