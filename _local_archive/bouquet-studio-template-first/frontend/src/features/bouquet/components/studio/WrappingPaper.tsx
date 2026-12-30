import * as React from 'react';
import { getWrappingStyle, type WrappingStyle } from '../../data/wrappingCatalog';

interface WrappingPaperProps {
  wrappingId: string;
}

function WrappingPattern({ style, idPrefix }: { style: WrappingStyle; idPrefix: string }) {
  return (
    <svg className="bouquet-wrapping-pattern" viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${idPrefix}-sheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff8ec" stopOpacity="0.28" />
          <stop offset="45%" stopColor={style.paper} stopOpacity="0" />
          <stop offset="100%" stopColor={style.paperDeep} stopOpacity="0.28" />
        </linearGradient>
      </defs>
      <rect width="400" height="520" fill={`url(#${idPrefix}-sheen)`} />
      {style.pattern === 'plain' &&
        [36, 78, 120, 162, 204, 246, 288, 330, 372, 414, 456].map((y) => (
          <path
            key={y}
            d={`M18 ${y} C 110 ${y - 10}, 250 ${y + 10}, 382 ${y - 2}`}
            fill="none"
            stroke={style.accent}
            strokeOpacity="0.2"
          />
        ))}
      {style.pattern === 'dots' &&
        Array.from({ length: 56 }, (_, index) => (
          <circle
            key={index}
            cx={26 + (index % 8) * 46}
            cy={28 + Math.floor(index / 8) * 72}
            r={index % 2 === 0 ? 3.4 : 2.2}
            fill={style.accent}
            opacity="0.3"
          />
        ))}
      {style.pattern === 'floral' &&
        [0, 1, 2, 3, 4, 5].map((row) =>
          [0, 1, 2, 3].map((col) => (
            <g key={`${row}-${col}`} transform={`translate(${42 + col * 88} ${44 + row * 78})`}>
              <circle cx="0" cy="0" r="6.5" fill={style.accent} opacity="0.24" />
              <circle cx="9" cy="3" r="4.2" fill={style.ink} opacity="0.14" />
              <path d="M-2 12 C 2 22, 10 18, 8 10" fill="none" stroke={style.accent} strokeOpacity="0.28" />
            </g>
          ))
        )}
      {style.pattern === 'damask' &&
        [0, 1, 2, 3, 4].map((row) =>
          [0, 1, 2].map((col) => (
            <g key={`${row}-${col}`} transform={`translate(${48 + col * 112} ${38 + row * 92})`}>
              <path d="M0 18 C 10 0, 28 0, 36 18 C 28 36, 10 36, 0 18 Z" fill={style.accent} opacity="0.22" />
              <path d="M18 6 V30" stroke={style.ink} strokeOpacity="0.18" />
            </g>
          ))
        )}
      {style.pattern === 'leaves' &&
        [0, 1, 2, 3, 4, 5, 6, 7, 8].map((index) => (
          <path
            key={index}
            d="M0 20 C 12 0, 28 8, 18 28 C 8 22, 4 28, 0 20 Z"
            fill={style.accent}
            opacity="0.3"
            transform={`translate(${28 + (index % 4) * 90} ${34 + Math.floor(index / 3) * 68}) rotate(${index * 18})`}
          />
        ))}
      {style.pattern === 'lattice' && (
        <>
          {Array.from({ length: 9 }, (_, index) => (
            <path key={`v-${index}`} d={`M${28 + index * 42} 0 L${28 + index * 42} 520`} stroke={style.accent} strokeOpacity="0.3" />
          ))}
          {Array.from({ length: 12 }, (_, index) => (
            <path key={`h-${index}`} d={`M0 ${22 + index * 42} L400 ${22 + index * 42}`} stroke={style.accent} strokeOpacity="0.22" />
          ))}
          {Array.from({ length: 8 }, (_, index) => (
            <circle key={`d-${index}`} cx={49 + (index % 4) * 84} cy={43 + Math.floor(index / 4) * 126} r="2.4" fill={style.accent} opacity="0.45" />
          ))}
        </>
      )}
    </svg>
  );
}

export const WrappingPreview: React.FC<{ wrappingId: string }> = ({ wrappingId }) => {
  const style = getWrappingStyle(wrappingId);
  return (
    <span
      className="bouquet-wrap-preview"
      style={{
        background: `linear-gradient(180deg, ${style.paper}, ${style.paperDeep})`,
        borderColor: `${style.accent}99`,
      }}
    >
      <WrappingPattern style={style} idPrefix={`preview-${style.id}`} />
    </span>
  );
};

const WrappingPaper: React.FC<WrappingPaperProps> = ({ wrappingId }) => {
  const style = getWrappingStyle(wrappingId);

  return (
    <div
      className="bouquet-wrapping"
      data-wrapping={style.id}
      style={{
        background: `linear-gradient(165deg, ${style.paper} 0%, ${style.paperDeep} 100%)`,
        borderColor: `${style.accent}88`,
      }}
    >
      <WrappingPattern style={style} idPrefix={`paper-${style.id}`} />
      <div className="bouquet-wrapping-fold bouquet-wrapping-fold-left" style={{ borderColor: style.accent }} />
      <div className="bouquet-wrapping-fold bouquet-wrapping-fold-right" style={{ borderColor: style.accent }} />
      <div className="bouquet-wrapping-cone" style={{ borderColor: style.accent, background: `linear-gradient(180deg, transparent, ${style.paperDeep}cc)` }} />
    </div>
  );
};

export default WrappingPaper;
