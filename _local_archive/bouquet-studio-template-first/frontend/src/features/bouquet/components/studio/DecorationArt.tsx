import * as React from 'react';
import type { BouquetDecorationType } from '../../data/wrappingCatalog';

interface DecorationArtProps {
  type: BouquetDecorationType;
  size?: number;
}

const DecorationArt: React.FC<DecorationArtProps> = ({ type, size = 42 }) => (
  <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
    {type === 'babys-breath' && (
      <g>
        <path d="M24 40 C 22 30, 26 24, 24 16" fill="none" stroke="#3F7A4A" strokeWidth="1.4" />
        {[
          [16, 16],
          [24, 12],
          [32, 17],
          [20, 22],
          [29, 23],
        ].map(([cx, cy]) => (
          <g key={`${cx}-${cy}`}>
            <circle cx={cx} cy={cy} r="3.4" fill="#F7F4EC" stroke="#CDB892" strokeWidth="0.6" />
            <circle cx={cx} cy={cy} r="1.1" fill="#E8C56A" />
          </g>
        ))}
      </g>
    )}
    {type === 'botanical-leaf' && (
      <path d="M10 30 C 14 12, 34 8, 38 22 C 30 20, 22 28, 18 38 C 16 32, 12 32, 10 30 Z" fill="#4F8A55" />
    )}
    {type === 'tiny-star' && (
      <path d="M24 6 L27.5 18 L40 18 L30 25.5 L34 38 L24 30.5 L14 38 L18 25.5 L8 18 L20.5 18 Z" fill="#E7C98A" />
    )}
    {type === 'heart' && (
      <path d="M24 40 C 10 30, 6 20, 14 14 C 19 10, 24 14, 24 18 C 24 14, 29 10, 34 14 C 42 20, 38 30, 24 40 Z" fill="#C45C74" />
    )}
    {type === 'gold-accent' && (
      <g>
        <circle cx="24" cy="24" r="7" fill="#C9A86A" />
        <circle cx="24" cy="24" r="3" fill="#F8E8D0" />
      </g>
    )}
    {type === 'gift-tag' && (
      <g>
        <path d="M12 14 H32 L38 24 L32 34 H12 Z" fill="#FFF4E2" stroke="#C5A16A" />
        <circle cx="17" cy="24" r="2" fill="#741B20" />
      </g>
    )}
  </svg>
);

export default DecorationArt;
