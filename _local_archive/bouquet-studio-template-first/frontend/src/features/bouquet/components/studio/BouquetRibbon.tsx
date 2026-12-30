import { motion } from 'framer-motion';
import * as React from 'react';
import type { BowStyle, RibbonFinish } from '../../data/wrappingCatalog';
import type { BouquetFlowerElement } from '../../store/bouquetStore';

interface BouquetRibbonProps {
  flowers: BouquetFlowerElement[];
  color: string;
  finish: RibbonFinish;
  bowStyle: BowStyle;
  width: number;
  ribbonStyleId: string;
  reducedMotion: boolean;
  showWrap?: boolean;
  showBow?: boolean;
  revealMotion?: boolean;
}

function shade(color: string, amount: number): string {
  const hex = color.replace('#', '');
  if (hex.length !== 6) return color;
  return `#${[0, 2, 4]
    .map((index) => {
      const channel = parseInt(hex.slice(index, index + 2), 16);
      return Math.max(0, Math.min(255, Math.round(channel + amount)))
        .toString(16)
        .padStart(2, '0');
    })
    .join('')}`;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const BouquetRibbon: React.FC<BouquetRibbonProps> = ({
  flowers,
  color,
  finish,
  bowStyle,
  width,
  ribbonStyleId,
  reducedMotion,
  showWrap = true,
  showBow = true,
  revealMotion = false,
}) => {
  const xs = flowers.map((flower) => flower.x);
  const ys = flowers.map((flower) => flower.y);
  const centerX = xs.length ? xs.reduce((sum, value) => sum + value, 0) / xs.length : 50;
  const lowestStem = ys.length ? Math.max(...ys) : 56;
  const stemY = Math.min(70, Math.max(56, lowestStem + 6));
  const spread = xs.length ? Math.max(26, Math.max(...xs) - Math.min(...xs) + 22) : 34;
  const deep = shade(color, finish === 'velvet' ? -34 : -20);
  const light = shade(color, finish === 'velvet' ? 16 : 36);
  const wrapOnly = ribbonStyleId === 'satin-wrap';
  const trailing = ribbonStyleId === 'trailing-sash' || bowStyle === 'trailing';
  const band = Math.max(10, Math.min(22, width));
  const bowVisible = showWrap && showBow;

  return (
    <div
      data-testid="bouquet-ribbon"
      data-ribbon-color={color}
      data-ribbon-finish={finish}
      data-bow-style={bowStyle}
      data-ribbon-style={ribbonStyleId}
      className="bouquet-ribbon"
      style={{
        left: `${centerX}%`,
        top: `${stemY}%`,
        width: `${Math.min(70, spread + 16)}%`,
      }}
    >
      <motion.div
        className="bouquet-ribbon-motion"
        initial={revealMotion && !reducedMotion ? { opacity: 0, scaleX: 0.62 } : false}
        animate={{ opacity: showWrap ? 1 : 0, scaleX: showWrap ? 1 : 0.62 }}
        transition={{ duration: reducedMotion ? 0.01 : revealMotion ? 0.7 : 0.22, ease: EASE_OUT }}
        style={{ transformOrigin: '50% 28%', width: '100%' }}
      >
        <svg viewBox="0 0 240 148" aria-hidden="true">
          <path
            d={`M10 36 C 58 22, 182 22, 230 36 C 186 ${36 + band * 0.7}, 54 ${36 + band * 0.7}, 10 36 Z`}
            fill={color}
          />
          <path
            d={`M18 44 C 66 34, 174 34, 222 44 C 176 ${44 + band * 0.5}, 64 ${44 + band * 0.5}, 18 44 Z`}
            fill={deep}
            opacity="0.38"
          />
          {finish === 'satin' && (
            <path d="M24 38 C 78 28, 162 28, 216 38" fill="none" stroke={light} strokeWidth="2.4" opacity="0.8" />
          )}
          {finish === 'velvet' && (
            <path d="M26 48 C 82 56, 158 56, 214 48" fill="none" stroke={deep} strokeWidth="2.6" opacity="0.6" />
          )}

          <motion.g
            initial={revealMotion && !reducedMotion ? { opacity: 0, scale: 0.45 } : false}
            animate={{ opacity: bowVisible ? 1 : 0, scale: bowVisible ? 1 : 0.45 }}
            transition={{ duration: reducedMotion ? 0.01 : revealMotion ? 0.62 : 0.2, ease: EASE_OUT }}
            style={{ transformOrigin: '120px 42px' }}
          >
            <ellipse cx="120" cy="42" rx="10" ry="8" fill={deep} />

            {!wrapOnly && (
              <>
                <path d="M118 42 C 86 12, 58 22, 70 48 C 88 40, 108 42, 118 42 Z" fill={color} />
                <path d="M122 42 C 154 12, 182 22, 170 48 C 152 40, 132 42, 122 42 Z" fill={finish === 'satin' ? light : color} />
                <path d="M116 42 C 94 26, 80 34, 88 46" fill="none" stroke={light} strokeWidth={finish === 'satin' ? 1.8 : 0.9} opacity="0.72" />
              </>
            )}

            {wrapOnly && (
              <path d="M106 36 H134 C 140 36, 140 52, 134 52 H106 C 100 52, 100 36, 106 36 Z" fill={deep} />
            )}

            {bowStyle === 'double' && !wrapOnly && (
              <>
                <path d="M118 50 C 94 34, 80 54, 94 66 C 106 58, 116 54, 118 50 Z" fill={deep} />
                <path d="M122 50 C 146 34, 160 54, 146 66 C 134 58, 124 54, 122 50 Z" fill={color} />
              </>
            )}

            <path
              d={trailing ? 'M114 52 C 100 90, 86 118, 70 140' : 'M114 52 C 106 82, 96 104, 86 124'}
              fill="none"
              stroke={color}
              strokeWidth={Math.max(7, width * 0.48)}
              strokeLinecap="round"
            />
            <path
              d={trailing ? 'M126 52 C 142 90, 158 118, 174 140' : 'M126 52 C 136 82, 146 104, 156 124'}
              fill="none"
              stroke={deep}
              strokeWidth={Math.max(7, width * 0.48)}
              strokeLinecap="round"
            />
          </motion.g>
        </svg>
      </motion.div>
    </div>
  );
};

export default BouquetRibbon;
