interface BloomStemProps {
  uid: string;
  lean?: number;
}

export default function BloomStem({ uid, lean = 0 }: BloomStemProps) {
  const tipX = 40 + lean;
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-stem`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1f4a32" />
          <stop offset="45%" stopColor="#3d7a4e" />
          <stop offset="100%" stopColor="#245538" />
        </linearGradient>
      </defs>
      <path
        d={`M40 78 C${38 + lean} 98 ${36 + lean} 118 ${tipX} 136`}
        fill="none"
        stroke={`url(#${uid}-stem)`}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d={`M40 96 C${46 + lean} 104 ${48 + lean} 112 ${44 + lean} 118`}
        fill="none"
        stroke="#2f6842"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </g>
  );
}
