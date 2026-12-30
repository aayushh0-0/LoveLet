import * as React from 'react';
import type { BouquetFlowerType } from '../../data/flowerCatalog';

interface BouquetFlowerArtProps {
  type: BouquetFlowerType;
  color: string;
  size?: number;
}

function shade(color: string, amount: number): string {
  const hex = color.replace('#', '');
  if (hex.length !== 6) return color;
  const next = [0, 2, 4].map((index) => {
    const channel = parseInt(hex.slice(index, index + 2), 16);
    return Math.max(0, Math.min(255, Math.round(channel + amount)))
      .toString(16)
      .padStart(2, '0');
  });
  return `#${next.join('')}`;
}

const BouquetFlowerArt: React.FC<BouquetFlowerArtProps> = ({ type, color, size = 120 }) => {
  const uid = React.useId().replace(/:/g, '');
  const deep = shade(color, -38);
  const mid = shade(color, -14);
  const light = shade(color, 32);
  const leaf = '#3F7A4A';
  const leafDeep = '#2C5A36';
  const leafLight = '#6AA06A';

  return (
    <svg viewBox="0 0 120 168" width={size} height={size * 1.34} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-petal`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={light} />
          <stop offset="55%" stopColor={color} />
          <stop offset="100%" stopColor={deep} />
        </linearGradient>
        <linearGradient id={`${uid}-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={leafLight} />
          <stop offset="100%" stopColor={leafDeep} />
        </linearGradient>
      </defs>

      <path
        d="M60 158 C57 126 63 104 60 86"
        fill="none"
        stroke={leafDeep}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path d="M58 128 C40 124 26 108 30 94 C46 98 56 114 58 128 Z" fill={`url(#${uid}-leaf)`} />
      <path d="M49 116 C44 110 40 104 42 98" fill="none" stroke={leafDeep} strokeWidth="0.8" />
      <path d="M62 116 C82 110 98 96 94 82 C76 86 66 102 62 116 Z" fill={leaf} />
      <path d="M72 108 C80 102 86 94 86 88" fill="none" stroke={leafDeep} strokeWidth="0.8" />

      {type === 'rose' && (
        <g>
          {[0, 51, 102, 153, 204, 255, 306].map((angle) => (
            <path
              key={angle}
              d="M60 78 C46 74 38 58 44 42 C48 32 56 28 60 36 C64 28 72 32 76 42 C82 58 74 74 60 78 Z"
              fill={deep}
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          {[24, 84, 144, 204, 264, 324].map((angle) => (
            <path
              key={`mid-${angle}`}
              d="M60 74 C50 70 45 56 50 44 C53 36 58 34 60 40 C62 34 67 36 70 44 C75 56 70 70 60 74 Z"
              fill={`url(#${uid}-petal)`}
              transform={`rotate(${angle} 60 59)`}
            />
          ))}
          {[10, 80, 150, 220, 290].map((angle) => (
            <path
              key={`inner-${angle}`}
              d="M60 68 C54 65 51 56 54 48 C56 43 59 42 60 46 C61 42 64 43 66 48 C69 56 66 65 60 68 Z"
              fill={light}
              transform={`rotate(${angle} 60 58)`}
            />
          ))}
          <path d="M60 64 C55 61 54 54 58 49 C59 47 61 47 62 49 C66 54 65 61 60 64 Z" fill={mid} />
          <circle cx="60" cy="56" r="4.2" fill="#E8C56A" />
          <circle cx="60" cy="56" r="1.8" fill="#C9A227" />
        </g>
      )}

      {type === 'tulip' && (
        <g>
          <path d="M60 90 C36 82 32 50 46 30 C52 22 68 22 74 30 C88 50 84 82 60 90 Z" fill={`url(#${uid}-petal)`} />
          <path d="M46 80 C36 62 40 40 52 28 C48 50 48 68 46 80 Z" fill={deep} />
          <path d="M74 80 C84 62 80 40 68 28 C72 50 72 68 74 80 Z" fill={light} />
          <path d="M60 84 C52 62 54 40 60 26 C66 40 68 62 60 84 Z" fill={mid} />
          <path d="M52 46 C56 38 64 38 68 46" fill="none" stroke={light} strokeWidth="1.2" />
        </g>
      )}

      {type === 'lily' && (
        <g>
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <g key={angle} transform={`rotate(${angle} 60 58)`}>
              <path
                d="M60 82 C46 70 44 44 52 22 C56 12 64 12 68 22 C76 44 74 70 60 82 Z"
                fill={`url(#${uid}-petal)`}
              />
              <path d="M60 74 C53 62 53 44 58 28 C59 23 61 23 62 28 C67 44 67 62 60 74 Z" fill={light} />
              <path d="M60 70 C58 56 59 40 60 26" fill="none" stroke={deep} strokeWidth="0.8" />
            </g>
          ))}
          {[20, 92, 164, 236, 308].map((angle) => (
            <g key={`stamen-${angle}`} transform={`rotate(${angle} 60 58)`}>
              <path d="M60 58 L60 44" stroke="#C9A227" strokeWidth="1.1" />
              <ellipse cx="60" cy="42" rx="1.8" ry="2.6" fill="#A67C1A" />
            </g>
          ))}
          <circle cx="60" cy="58" r="5" fill="#F3D48A" />
        </g>
      )}

      {type === 'lavender' && (
        <g>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => (
            <g key={index}>
              <ellipse
                cx={50 - (index % 2)}
                cy={26 + index * 7.2}
                rx="8"
                ry="5.4"
                fill={index % 2 ? deep : `url(#${uid}-petal)`}
                transform={`rotate(-18 50 ${26 + index * 7.2})`}
              />
              <ellipse
                cx={70 + (index % 2)}
                cy={28 + index * 7.2}
                rx="8"
                ry="5.4"
                fill={index % 2 ? color : light}
                transform={`rotate(18 70 ${28 + index * 7.2})`}
              />
            </g>
          ))}
          <ellipse cx="60" cy="22" rx="6.5" ry="5.2" fill={light} />
        </g>
      )}

      {type === 'peony' && (
        <g>
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((angle) => (
            <ellipse
              key={angle}
              cx="60"
              cy="44"
              rx="13"
              ry="22"
              fill={angle % 72 === 0 ? `url(#${uid}-petal)` : deep}
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          {[18, 54, 90, 126, 162, 198, 234, 270, 306, 342].map((angle) => (
            <ellipse
              key={`mid-${angle}`}
              cx="60"
              cy="48"
              rx="10"
              ry="16"
              fill={mid}
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          {[24, 84, 144, 204, 264, 324].map((angle) => (
            <ellipse
              key={`inner-${angle}`}
              cx="60"
              cy="52"
              rx="7"
              ry="11"
              fill={light}
              transform={`rotate(${angle} 60 60)`}
            />
          ))}
          <circle cx="60" cy="60" r="8" fill="#F0CF72" />
          <circle cx="60" cy="60" r="3.5" fill="#C9A227" />
        </g>
      )}

      {type === 'babys-breath' && (
        <g>
          <path d="M60 96 C48 82 38 72 32 58" fill="none" stroke={leaf} strokeWidth="1.5" />
          <path d="M60 96 C74 80 86 70 94 56" fill="none" stroke={leaf} strokeWidth="1.5" />
          <path d="M60 90 C58 70 56 54 52 38" fill="none" stroke={leafDeep} strokeWidth="1.5" />
          <path d="M60 88 C66 70 72 56 78 40" fill="none" stroke={leaf} strokeWidth="1.4" />
          {[
            [32, 56],
            [40, 66],
            [52, 36],
            [64, 42],
            [78, 38],
            [94, 54],
            [60, 50],
            [46, 48],
            [72, 62],
            [84, 68],
            [38, 74],
          ].map(([cx, cy]) => (
            <g key={`${cx}-${cy}`}>
              {[0, 72, 144, 216, 288].map((angle) => (
                <ellipse
                  key={angle}
                  cx={cx}
                  cy={cy - 3.2}
                  rx="2.1"
                  ry="3.4"
                  fill={color}
                  stroke="#CDB892"
                  strokeWidth="0.45"
                  transform={`rotate(${angle} ${cx} ${cy})`}
                />
              ))}
              <circle cx={cx} cy={cy} r="1.5" fill="#E8C56A" />
            </g>
          ))}
        </g>
      )}

      {type === 'cherry-blossom' && (
        <g>
          {[0, 72, 144, 216, 288].map((angle) => (
            <g key={angle} transform={`rotate(${angle} 60 58)`}>
              <path
                d="M60 72 C48 66 46 48 54 34 C57 28 63 28 66 34 C74 48 72 66 60 72 Z"
                fill={`url(#${uid}-petal)`}
              />
              <path d="M60 58 C58 50 59 42 60 34" fill="none" stroke={deep} strokeWidth="0.7" />
              <path d="M56 38 C58 34 62 34 64 38" fill="none" stroke={light} strokeWidth="1" />
            </g>
          ))}
          <circle cx="60" cy="58" r="6.2" fill="#F3D48A" />
          {[0, 51, 102, 153, 204, 255, 306].map((angle) => (
            <g key={`stamen-${angle}`} transform={`rotate(${angle} 60 58)`}>
              <path d="M60 58 L60 49" stroke="#C9A227" strokeWidth="0.9" />
              <circle cx="60" cy="48" r="1.2" fill="#A67C1A" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
};

export default React.memo(BouquetFlowerArt);
