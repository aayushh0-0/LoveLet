import * as React from 'react';

const CherryBlossomRight = React.memo(({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 140 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="petalGradientRight" cx="100%" cy="0%" r="70%" fx="80%" fy="20%">
        <stop offset="0%" stopColor="#F4BCC9" />
        <stop offset="100%" stopColor="#EFA3B5" />
      </radialGradient>
    </defs>

    {/* Main curved branch - mirrored */}
    <path
      d="M 135 95 C 115 82 85 65 65 68 C 45 71 15 85 5 88"
      stroke="#4D5A3A"
      strokeWidth="2.2"
      strokeLinecap="round"
    />

    {/* Secondary stems */}
    <path
      d="M 105 70 C 110 55 95 40 105 25"
      stroke="#4D5A3A"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M 65 68 C 60 52 45 38 25 32"
      stroke="#4D5A3A"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M 120 88 C 125 75 130 70 132 60"
      stroke="#4D5A3A"
      strokeWidth="1.2"
      strokeLinecap="round"
    />

    {/* Sage green leaves */}
    <path
      d="M 110 21 Q 118 15 122 24 Q 115 30 110 21 Z"
      fill="#77865A"
      opacity="0.9"
    />
    <path
      d="M 35 29 Q 26 23 22 32 Q 29 38 35 29 Z"
      fill="#77865A"
      opacity="0.9"
    />
    <path
      d="M 82 47 Q 89 39 93 45 Q 86 53 82 47 Z"
      fill="#77865A"
      opacity="0.85"
    />
    <path
      d="M 48 64 Q 54 56 58 62 Q 51 70 48 64 Z"
      fill="#77865A"
      opacity="0.85"
    />
    <path
      d="M 126 57 Q 132 49 136 55 Q 129 61 126 57 Z"
      fill="#77865A"
      opacity="0.8"
    />

    {/* Five-petal cherry blossoms - individual petal shapes */}
    <g transform="translate(102, 32)">
      <path d="M 0 -9 C 3 -13 9 -11 10 -6 C 11 -1 7 3 3 3 C -1 3 -5 -1 -4 -6 C -4 -11 -6 -13 0 -9 Z" fill="url(#petalGradientRight)" opacity="0.95" />
      <circle r="2" fill="#C49A48" />
    </g>
    <g transform="translate(70, 58)">
      <path d="M 0 -8 C 2.5 -11.5 7.5 -10 8 -5.5 C 8.5 -1 6 1 4 1 C 0.5 1 -2 -1 -1.5 -5.5 C -1 -10 1.5 -11.5 0 -8 Z" fill="#F4BCC9" opacity="0.9" />
      <circle r="1.5" fill="#C49A48" opacity="0.9" />
    </g>
    <g transform="translate(32, 36)">
      <path d="M 0 -7 C 2 -9.5 6.5 -8.5 7 -5 C 7.5 -0.5 5.2 0 3.5 0 C 1.8 0 -0.5 -0.5 0 -5 C 0 -8.5 2 -9.5 0 -7 Z" fill="#EFA3B5" opacity="0.85" />
      <circle r="1.2" fill="#C49A48" opacity="0.85" />
    </g>

    {/* Buds */}
    <circle cx="126" cy="68" r="3" fill="#EFA3B5" opacity="0.95" />
    <circle cx="134" cy="58" r="2.5" fill="#C49A48" opacity="0.9" />
    <circle cx="20" cy="82" r="3" fill="#F4BCC9" opacity="0.9" />
    <circle cx="52" cy="44" r="2.5" fill="#EFA3B5" opacity="0.85" />
  </svg>
));

CherryBlossomRight.displayName = 'CherryBlossomRight';
export default CherryBlossomRight;
