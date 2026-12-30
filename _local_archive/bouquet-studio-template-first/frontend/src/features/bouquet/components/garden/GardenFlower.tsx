import * as React from 'react';
import {
  GARDEN_HUES,
  type GardenBloomKind,
  type GardenFlowerSpec,
} from '../../data/gardenLayout';

interface GardenFlowerProps {
  flower: GardenFlowerSpec;
}

function petalAngles(kind: GardenBloomKind): number[] {
  if (kind === 'star') return [0, 72, 144, 216, 288];
  if (kind === 'cup') return [-42, -21, 0, 21, 42];
  if (kind === 'spray') return [-54, -27, 0, 27, 54, 81];
  return [0, 45, 90, 135, 180, 225, 270, 315];
}

function PetalShape({ kind }: { kind: GardenBloomKind }) {
  if (kind === 'cup') {
    return (
      <>
        <path d="M70 92 C50 82 44 54 56 32 C62 24 78 24 84 32 C96 54 90 82 70 92 Z" />
        <path
          d="M70 84 C58 76 56 56 64 40 C67 34 73 34 76 40 C84 56 82 76 70 84 Z"
          fill="rgba(232,255,255,0.28)"
        />
      </>
    );
  }
  if (kind === 'star') {
    return (
      <>
        <path d="M70 94 C54 78 50 50 62 30 C66 22 74 22 78 30 C90 50 86 78 70 94 Z" />
        <path
          d="M70 86 C60 74 58 54 66 38 C68 33 72 33 74 38 C82 54 80 74 70 86 Z"
          fill="rgba(255,255,255,0.26)"
        />
      </>
    );
  }
  if (kind === 'spray') {
    return (
      <>
        <path d="M70 90 C58 80 56 56 64 40 C67 34 73 34 76 40 C84 56 82 80 70 90 Z" />
        <path
          d="M70 84 C63 76 62 58 67 46 C69 42 71 42 73 46 C78 58 77 76 70 84 Z"
          fill="rgba(255,255,255,0.24)"
        />
      </>
    );
  }
  return (
    <>
      <path d="M70 96 C46 84 38 54 56 28 C63 18 77 18 84 28 C102 54 94 84 70 96 Z" />
      <path
        d="M70 88 C54 78 50 56 62 36 C66 29 74 29 78 36 C90 56 86 78 70 88 Z"
        fill="rgba(255,255,255,0.3)"
      />
    </>
  );
}

const GardenFlower: React.FC<GardenFlowerProps> = ({ flower }) => {
  const palette = GARDEN_HUES[flower.hue];
  const gradientId = `${flower.id}-petal`;
  const innerGradientId = `${flower.id}-inner`;
  const glowId = `${flower.id}-glow`;
  const angles = petalAngles(flower.kind);
  const svgHeight = flower.stemHeight;
  const svgWidth = Math.round(svgHeight * 0.58);
  const bend = flower.stemBend;
  const stemPath = `M70 332 C${70 + bend} 268 ${70 - bend * 0.7} 206 ${70 + bend * 0.35} 148 C${64 + bend * 0.2} 128 70 112 70 98`;
  const stemHighlight = `M70 332 C${74 + bend * 0.4} 266 ${66 - bend * 0.3} 208 ${72} 148 C75 128 70 112 70 98`;

  return (
    <div
      data-testid="garden-flower"
      data-depth={flower.depth}
      data-low={flower.low ? 'true' : 'false'}
      data-hide-mobile={flower.hideOnMobile ? 'true' : 'false'}
      className="garden-flower"
      style={
        {
          left: `${flower.xPercent}%`,
          ['--flower-scale' as string]: flower.scale,
          ['--flower-rotate' as string]: `${flower.rotate}deg`,
          ['--grow-delay' as string]: `${flower.delayMs}ms`,
          ['--sway-duration' as string]: `${flower.swayDuration}s`,
        } as React.CSSProperties
      }
    >
      <svg
        className="garden-flower-svg"
        viewBox="0 0 140 340"
        width={svgWidth}
        height={svgHeight}
        preserveAspectRatio="xMidYMax meet"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#F4FFFF" />
            <stop offset="28%" stopColor={palette.petal} />
            <stop offset="100%" stopColor={palette.petalDeep} />
          </linearGradient>
          <linearGradient id={innerGradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor={palette.petal} />
            <stop offset="100%" stopColor={palette.petalDeep} />
          </linearGradient>
          <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={palette.center} />
            <stop offset="38%" stopColor={palette.petal} />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>

        <ellipse
          className="garden-flower-glow"
          cx="70"
          cy="86"
          rx="48"
          ry="40"
          fill={`url(#${glowId})`}
        />

        <g className="garden-stem">
          <path
            d={stemPath}
            fill="none"
            stroke={palette.stem}
            strokeWidth="3.3"
            strokeLinecap="round"
          />
          <path
            d={stemHighlight}
            fill="none"
            stroke="rgba(232,255,255,0.34)"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        </g>

        <g className="garden-leaf garden-leaf-left">
          <path
            d="M68 252 C34 238 12 206 20 178 C48 188 66 218 68 252 Z"
            fill="#1F8A70"
            stroke="#7DF9FF"
            strokeOpacity="0.42"
          />
          <path
            d="M62 234 C44 222 30 204 34 188"
            fill="none"
            stroke="rgba(165,243,252,0.5)"
            strokeWidth="1.1"
          />
        </g>
        <g className="garden-leaf garden-leaf-right">
          <path
            d="M72 210 C108 196 132 166 124 140 C94 150 76 180 72 210 Z"
            fill="#23956C"
            stroke="#7DF9FF"
            strokeOpacity="0.38"
          />
          <path
            d="M78 196 C100 184 116 164 118 148"
            fill="none"
            stroke="rgba(165,243,252,0.45)"
            strokeWidth="1.1"
          />
        </g>
        <g className="garden-leaf garden-leaf-low">
          <path
            d="M70 292 C46 282 30 262 36 244 C56 252 68 272 70 292 Z"
            fill="#18705C"
            stroke="#7DF9FF"
            strokeOpacity="0.32"
          />
        </g>
        <g className="garden-leaf garden-leaf-mid">
          <path
            d="M69 176 C48 164 38 146 44 130 C60 138 68 156 69 176 Z"
            fill="#1F8A70"
            stroke="#7DF9FF"
            strokeOpacity="0.3"
          />
        </g>

        <g className="garden-bloom">
          <g className="garden-bud">
            <ellipse cx="70" cy="108" rx="9" ry="14" fill={palette.petalDeep} />
            <ellipse cx="70" cy="104" rx="5" ry="8" fill={palette.petal} />
          </g>
          {angles.map((angle, index) => (
            <g key={`${flower.id}-petal-${angle}`} transform={`rotate(${angle} 70 86)`}>
              <g
                className="garden-petal"
                fill={`url(#${gradientId})`}
                style={
                  {
                    ['--petal-delay' as string]: `${1120 + index * 70}ms`,
                    ['--petal-close' as string]: `${index % 2 === 0 ? -22 : 20}deg`,
                  } as React.CSSProperties
                }
              >
                <PetalShape kind={flower.kind} />
              </g>
            </g>
          ))}
          {flower.kind === 'lotus' &&
            [22, 67, 112, 157, 202, 247, 292, 337].map((angle, index) => (
              <g key={`${flower.id}-inner-${angle}`} transform={`rotate(${angle} 70 86)`}>
                <g
                  className="garden-petal"
                  fill={`url(#${innerGradientId})`}
                  opacity="0.92"
                  style={
                    {
                      ['--petal-delay' as string]: `${1420 + index * 55}ms`,
                      ['--petal-close' as string]: `${index % 2 === 0 ? 16 : -16}deg`,
                    } as React.CSSProperties
                  }
                >
                  <path d="M70 90 C58 80 56 60 64 44 C67 38 73 38 76 44 C84 60 82 80 70 90 Z" />
                </g>
              </g>
            ))}
          <circle className="garden-bloom-core" cx="70" cy="86" r="11" fill={palette.center} />
          <circle cx="70" cy="86" r="6.2" fill={palette.petal} />
          <circle cx="70" cy="86" r="3.2" fill="#FFFFFF" />
        </g>
      </svg>
    </div>
  );
};

export default GardenFlower;
