import type { BloomArtProps } from '../types';

function Sprig({ x, y, rotate }: { x: number; y: number; rotate: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <path d="M0 0 C2 -28 4 -56 0 -92" fill="none" stroke="#3d7a4c" strokeWidth="2" />
      {[-78, -66, -54, -42, -30, -18].map((offset) => (
        <g key={offset}>
          <ellipse cx="-12" cy={offset - 4} rx="11" ry="3.4" fill="#7fbf78" transform={`rotate(-28 -12 ${offset - 4})`} />
          <ellipse cx="12" cy={offset - 4} rx="11" ry="3.4" fill="#5ea066" transform={`rotate(28 12 ${offset - 4})`} />
        </g>
      ))}
    </g>
  );
}

export default function FeatherySprigsGreenery({ uid }: BloomArtProps) {
  return (
    <svg viewBox="0 0 400 460" aria-hidden="true" focusable="false" data-uid={uid}>
      <Sprig x={200} y={352} rotate={0} />
      <Sprig x={200} y={352} rotate={-26} />
      <Sprig x={200} y={352} rotate={26} />
      <Sprig x={200} y={352} rotate={-50} />
      <Sprig x={200} y={352} rotate={50} />
      <Sprig x={200} y={352} rotate={-72} />
      <Sprig x={200} y={352} rotate={72} />
    </svg>
  );
}
