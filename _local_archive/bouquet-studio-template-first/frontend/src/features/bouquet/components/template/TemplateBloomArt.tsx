import * as React from 'react';
import { getFlowerPalette } from '../../data/templates/catalog';
import { bloomVariant, seededRange } from '../../data/templates/motion';
import type { BloomKind, ColorPalette } from '../../data/templates/types';

export type BloomView = 'front' | 'three-quarter' | 'bud';

interface TemplateBloomArtProps {
  kind: BloomKind;
  colorKey: string;
  uid: string;
  bloomId?: string;
  view?: BloomView;
}

function PetalGradient({ id, palette }: { id: string; palette: ColorPalette }) {
  return (
    <linearGradient id={id} x1="0.18" y1="0.05" x2="0.82" y2="1">
      <stop offset="0%" stopColor={palette.highlight} />
      <stop offset="38%" stopColor={palette.base} />
      <stop offset="100%" stopColor={palette.shadow} />
    </linearGradient>
  );
}

function ContactShadow({ palette }: { palette: ColorPalette }) {
  return <ellipse cx="0" cy="11" rx="12" ry="4.2" fill={palette.shadow} opacity="0.28" />;
}

function RoseBloom({
  palette,
  petalId,
  view,
  seed,
}: {
  palette: ColorPalette;
  petalId: string;
  view: BloomView;
  seed: string;
}) {
  if (view === 'bud') {
    return (
      <g>
        <ContactShadow palette={palette} />
        <g className="bouquet-petal-outer">
          <path d="M0 13 C-8 8 -9.4 -5 -3.4 -14.2 C-1.2 -17.6 2.4 -17.2 5.4 -12.2 C9.6 -5.2 7.4 8.4 0 13 Z" fill={palette.shadow} stroke={palette.edge} strokeWidth="0.5" />
        </g>
        <g className="bouquet-petal-mid">
          <path d="M0.4 10.4 C-5.4 6.2 -5.6 -3.2 -1.2 -10.6 C0.8 -13.4 3.2 -12.6 5.2 -8.4 C7.4 -2.6 5.2 7.2 0.4 10.4 Z" fill={`url(#${petalId})`} stroke={palette.edge} strokeWidth="0.4" />
        </g>
        <g className="bouquet-petal-inner">
          <path d="M1.2 6.2 C-0.8 3.2 -0.6 -2.2 2.2 -6.4 C3.2 -8.2 4.4 -7.2 5.2 -5.2 C6.2 -1.4 4.2 5.2 1.2 6.2 Z" fill={palette.highlight} />
        </g>
      </g>
    );
  }

  const skew = view === 'three-quarter' ? 0.86 : 1;
  const tilt = (view === 'three-quarter' ? -8 : view === 'front' ? 2 : 0) + seededRange(seed, -3.5, 3.5, 9);
  const turn = seededRange(seed, -7, 7, 11);
  const outer =
    'M0 6.4 C-7.6 4.8 -13.8 -2.4 -10.6 -12.2 C-8.2 -18.8 1.6 -20.4 7.2 -15.6 C13.6 -10.2 12.8 3.4 5.4 6.8 C3.2 7.8 1.2 7.4 0 6.4 Z';
  const mid =
    'M0 4.6 C-6.2 3.2 -9.4 -2.8 -6.6 -9.8 C-4.4 -13.8 1.8 -14.4 5.2 -11 C8.8 -7.4 8.2 2.2 3.6 4.8 C2.2 5.5 0.8 5.2 0 4.6 Z';
  const lip =
    'M0 3.2 C-4.6 2.2 -6.8 -2.2 -4.6 -7.4 C-2.8 -10.8 1.8 -11.2 4.4 -8.6 C7.2 -5.8 6.6 1.6 3.2 3.4 C1.8 4 0.8 3.8 0 3.2 Z';

  return (
    <g transform={`rotate(${tilt}) scale(${skew} 1)`}>
      <ContactShadow palette={palette} />
      <ellipse cx="0" cy="1" rx="15.4" ry="14.6" fill={palette.shadow} />
      <g className="bouquet-petal-outer">
        {[
          { x: 0.2, y: -6.6, r: -10, s: 1.24 },
          { x: 7.4, y: -3.4, r: 44, s: 1.18 },
          { x: 8.2, y: 3.6, r: 102, s: 1.14 },
          { x: 2.2, y: 7.8, r: 156, s: 1.16 },
          { x: -6.4, y: 5.2, r: 214, s: 1.12 },
          { x: -7.8, y: -1.8, r: 268, s: 1.16 },
          { x: -3.2, y: -6.4, r: 322, s: 1.2 },
        ].map((petal) => (
          <path
            key={`outer-${petal.r}`}
            d={outer}
            fill={palette.shadow}
            stroke={palette.edge}
            strokeWidth="0.48"
            transform={`translate(${petal.x} ${petal.y}) rotate(${petal.r + turn}) scale(${petal.s})`}
          />
        ))}
      </g>
      <g className="bouquet-petal-mid">
        {[
          { x: 0.5, y: -3.9, r: 16, s: 1 },
          { x: 4.8, y: 0.1, r: 80, s: 0.96 },
          { x: 1.6, y: 4.5, r: 144, s: 0.98 },
          { x: -3.8, y: 2.5, r: 206, s: 0.94 },
          { x: -3.5, y: -2.9, r: 272, s: 0.96 },
        ].map((petal) => (
          <path
            key={`mid-${petal.r}`}
            d={mid}
            fill={`url(#${petalId})`}
            stroke={palette.edge}
            strokeWidth="0.38"
            transform={`translate(${petal.x} ${petal.y}) rotate(${petal.r + turn}) scale(${petal.s})`}
          />
        ))}
      </g>
      <g className="bouquet-petal-inner">
        {[
          { x: 0.3, y: -1.7, r: 32, s: 0.72 },
          { x: 2.1, y: 1.3, r: 120, s: 0.68 },
          { x: -1.7, y: 1.1, r: 204, s: 0.66 },
          { x: -0.7, y: -1.9, r: 292, s: 0.68 },
        ].map((petal) => (
          <path
            key={`in-${petal.r}`}
            d={lip}
            fill={palette.highlight}
            stroke={palette.edge}
            strokeWidth="0.28"
            transform={`translate(${petal.x} ${petal.y}) rotate(${petal.r + turn}) scale(${petal.s})`}
          />
        ))}
        <path
          d="M-1.2 -5.4 C2.6 -7.2 6.2 -3.8 5.8 0.4 C5.4 4.2 1.8 6.4 -1.6 5 C-4.8 3.6 -5.4 -0.2 -3.6 -3.4 C-2.8 -4.6 -2.2 -5 -1.2 -5.4 Z"
          fill={palette.base}
          stroke={palette.edge}
          strokeWidth="0.32"
        />
        <path d="M0.2 -3.2 C2.1 -3.8 3.7 -2.1 3.5 -0.2 C3.3 1.7 1.6 2.8 -0.1 2.3 C-1.8 1.8 -2.2 -0.1 -1.3 -1.8 C-0.9 -2.6 -0.4 -3 0.2 -3.2 Z" fill={palette.shadow} />
        <path d="M-0.8 -1.2 C0.6 -2.4 2.2 -1.6 2.2 -0.2 C2.2 1.2 0.8 1.8 -0.4 1.2 C-1.4 0.6 -1.6 -0.4 -0.8 -1.2 Z" fill={palette.highlight} opacity="0.55" />
        <path d="M-6.8 -8.8 C-3.2 -12 1.6 -12.2 4.6 -9.4" fill="none" stroke={palette.highlight} strokeWidth="0.7" opacity="0.42" />
      </g>
    </g>
  );
}

function SunflowerBloom({
  palette,
  petalId,
  view,
}: {
  palette: ColorPalette;
  petalId: string;
  view: BloomView;
}) {
  const squash = view === 'three-quarter' ? 0.84 : 1;
  if (view === 'bud') {
    return (
      <g>
        <g className="bouquet-petal-outer">
          <path d="M0 14.4 C-8.4 8.2 -9.4 -6.4 -3.2 -16.6 C0 -20.6 3.2 -19.4 6.2 -14.4 C10.4 -6.2 8.2 9.2 0 14.4 Z" fill={palette.shadow} stroke={palette.edge} strokeWidth="0.5" />
        </g>
        <g className="bouquet-petal-inner">
          <path d="M0.4 11.2 C-5.2 6.2 -5.4 -4.2 -1.2 -12.2 C1 -15.2 3.2 -14.2 5.2 -10.2 C7.2 -4.2 5.2 8.2 0.4 11.2 Z" fill={`url(#${petalId})`} />
        </g>
      </g>
    );
  }
  return (
    <g transform={`scale(${squash} 1)`}>
      <ContactShadow palette={palette} />
      <g className="bouquet-petal-outer">
        {Array.from({ length: 18 }, (_, index) => index * 20).map((angle) => (
          <path
            key={`back-${angle}`}
            d="M0 11.2 C-6.6 4.6 -9.8 -15.4 -3.8 -31.8 C-1.6 -37.4 1.8 -37.6 4 -31.4 C10.2 -15.2 7.4 4.8 0 11.2 Z"
            fill={palette.shadow}
            stroke={palette.edge}
            strokeWidth="0.42"
            transform={`rotate(${angle + 9})`}
          />
        ))}
      </g>
      <g className="bouquet-petal-mid">
        {Array.from({ length: 16 }, (_, index) => index * 22.5).map((angle) => (
          <path
            key={angle}
            d="M0 8.6 C-5.8 2.2 -8.2 -14.2 -3.2 -28.6 C-1.1 -33.8 1.5 -34 3.4 -28.4 C8.6 -14.2 6.4 2.4 0 8.6 Z"
            fill={`url(#${petalId})`}
            stroke={palette.edge}
            strokeWidth="0.5"
            transform={`rotate(${angle})`}
          />
        ))}
      </g>
      <g className="bouquet-petal-inner">
        <path d="M0 -13.6 C7.5 -13.6 13.6 -7.5 13.6 0 C13.6 7.5 7.5 13.6 0 13.6 C-7.5 13.6 -13.6 7.5 -13.6 0 C-13.6 -7.5 -7.5 -13.6 0 -13.6 Z" fill="#5A3418" stroke="#3A2412" strokeWidth="1.05" />
        <path d="M0 -9.4 C5.2 -9.4 9.4 -5.2 9.4 0 C9.4 5.2 5.2 9.4 0 9.4 C-5.2 9.4 -9.4 5.2 -9.4 0 C-9.4 -5.2 -5.2 -9.4 0 -9.4 Z" fill="#3A2412" />
        {Array.from({ length: 22 }, (_, index) => index).map((index) => (
          <ellipse
            key={`seed-${index}`}
            cx="0"
            cy="-6.1"
            rx="1.15"
            ry="1.55"
            fill={index % 2 ? '#8A5A2A' : '#A56A32'}
            transform={`rotate(${index * (360 / 22)})`}
          />
        ))}
        {Array.from({ length: 14 }, (_, index) => index * (360 / 14)).map((angle) => (
          <ellipse
            key={`seed-in-${angle}`}
            cx="0"
            cy="-3.1"
            rx="0.85"
            ry="1.15"
            fill="#C4893A"
            transform={`rotate(${angle + 12})`}
          />
        ))}
        <circle cx="0" cy="0" r="1.4" fill="#D4A24A" />
      </g>
    </g>
  );
}

function LavenderFloret({
  x,
  y,
  scale,
  palette,
  shade,
}: {
  x: number;
  y: number;
  scale: number;
  palette: ColorPalette;
  shade: boolean;
}) {
  const fill = shade ? palette.shadow : palette.base;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <path
          key={angle}
          d="M0 0.4 C-1.8 -0.4 -2.1 -3.6 0 -4.6 C2.1 -3.6 1.8 -0.4 0 0.4 Z"
          fill={angle === 0 ? palette.highlight : fill}
          stroke={palette.edge}
          strokeWidth="0.22"
          transform={`rotate(${angle})`}
        />
      ))}
      <circle cx="0" cy="-0.2" r="0.55" fill={palette.highlight} />
    </g>
  );
}

function LavenderSprig({
  palette,
  leaf,
  view,
  seed,
}: {
  palette: ColorPalette;
  leaf: ColorPalette;
  view: BloomView;
  seed: string;
}) {
  const lean = view === 'three-quarter' ? 5 : seededRange(seed, -2.5, 2.5, 8);
  const whorls = view === 'bud' ? 6 : 11;
  return (
    <g transform={`rotate(${lean})`}>
      <path d="M0 50 C-1.6 28 1.4 8 0.2 -46" fill="none" stroke={leaf.shadow} strokeWidth="2.15" strokeLinecap="round" />
      <path d="M0.7 50 C-0.7 28 1.9 8 0.9 -46" fill="none" stroke={leaf.highlight} strokeWidth="0.75" opacity="0.72" />
      <path d="M0.2 22 C-9.4 13 -13.4 3 -12.2 -7.2" fill="none" stroke={leaf.base} strokeWidth="1.05" />
      <path d="M0.2 13 C9.2 6 13.2 -3.2 12.1 -13.2" fill="none" stroke={leaf.shadow} strokeWidth="1.05" />
      <g className="bouquet-petal-outer">
        {Array.from({ length: whorls }, (_, index) => {
          const y = 32 - index * (view === 'bud' ? 6.2 : 6.1) - seededRange(seed, 0, 1.4, index + 2);
          const spread = 4.2 + (index % 3) * 0.45;
          return (
            <g key={`whorl-${index}`}>
              <LavenderFloret x={-spread} y={y} scale={0.92 + (index % 2) * 0.08} palette={palette} shade={index % 2 === 0} />
              <LavenderFloret x={spread} y={y + 1.3} scale={0.88 + ((index + 1) % 2) * 0.1} palette={palette} shade={index % 2 === 1} />
              <LavenderFloret x={0.2} y={y - 2.4} scale={0.78} palette={palette} shade={false} />
            </g>
          );
        })}
      </g>
      <g className="bouquet-petal-inner">
        <LavenderFloret x={0} y={view === 'bud' ? -8 : -40} scale={0.86} palette={palette} shade={false} />
        <path d="M0 -44.2 C-3.4 -44.6 -4.4 -48.6 0 -50.6 C4.4 -48.6 3.4 -44.6 0 -44.2 Z" fill={palette.highlight} stroke={palette.edge} strokeWidth="0.3" />
      </g>
    </g>
  );
}

const TemplateBloomArt: React.FC<TemplateBloomArtProps> = ({ kind, colorKey, uid, bloomId = uid, view }) => {
  const palette = getFlowerPalette(colorKey);
  const petalId = `${uid}-petal`;
  const coolId = `${uid}-cool`;
  const leaf = getFlowerPalette('foliage');
  const resolvedView = view ?? bloomVariant(bloomId);
  const isWhiteKind = colorKey === 'ivory' || colorKey === 'soft-cream' || colorKey === 'white' || kind === 'white-rose';

  return (
    <g>
      <defs>
        <PetalGradient id={petalId} palette={palette} />
        {isWhiteKind && (
          <linearGradient id={coolId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F7FBFC" />
            <stop offset="48%" stopColor={palette.base} />
            <stop offset="100%" stopColor={colorKey === 'soft-cream' ? '#C4AE84' : '#A89B8C'} />
          </linearGradient>
        )}
      </defs>

      {kind === 'sunflower' && <SunflowerBloom palette={palette} petalId={petalId} view={resolvedView} />}
      {(kind === 'rose' || kind === 'white-rose') && (
        <RoseBloom palette={palette} petalId={isWhiteKind ? coolId : petalId} view={resolvedView} seed={bloomId} />
      )}
      {kind === 'lavender' && <LavenderSprig palette={palette} leaf={leaf} view={resolvedView} seed={bloomId} />}

      {kind === 'ranunculus' && (
        <g transform={resolvedView === 'three-quarter' ? 'scale(0.88 1)' : resolvedView === 'bud' ? 'scale(0.72)' : undefined}>
          <ContactShadow palette={palette} />
          <g className="bouquet-petal-outer">
            {[
              { x: 0, y: -8.4, r: -12, s: 1.16 },
              { x: 10.4, y: -4.1, r: 48, s: 1.1 },
              { x: 11.4, y: 6.3, r: 112, s: 1.06 },
              { x: 2.1, y: 12.4, r: 172, s: 1.08 },
              { x: -9.4, y: 7.1, r: 232, s: 1.04 },
              { x: -11.4, y: -3.3, r: 292, s: 1.08 },
            ].map((petal) => (
              <path
                key={`ran-${petal.r}`}
                d="M0 2.4 C-6.8 0.1 -9 -8.8 -4.4 -16.2 C-1.2 -19.8 3.4 -19.6 5.6 -15.4 C9.8 -8.2 7.6 0.4 0 2.4 Z"
                fill={isWhiteKind ? `url(#${coolId})` : petal.r % 96 === 0 ? palette.shadow : `url(#${petalId})`}
                stroke={palette.edge}
                strokeWidth="0.4"
                transform={`translate(${petal.x} ${petal.y}) rotate(${petal.r}) scale(${petal.s})`}
              />
            ))}
          </g>
          <g className="bouquet-petal-mid">
            {[
              { x: 0.8, y: -5.1, r: 18, s: 0.9 },
              { x: 6.4, y: 1.4, r: 88, s: 0.86 },
              { x: 0.4, y: 6.4, r: 158, s: 0.88 },
              { x: -5.6, y: 1.1, r: 230, s: 0.84 },
            ].map((petal) => (
              <path
                key={`ran-mid-${petal.r}`}
                d="M0 1.8 C-5 0 -6.2 -7.2 -2.8 -12.2 C-0.6 -14.6 2.4 -14.4 4.1 -11.8 C6.8 -7.2 5.4 -0.2 0 1.8 Z"
                fill={`url(#${petalId})`}
                stroke={palette.edge}
                strokeWidth="0.3"
                transform={`translate(${petal.x} ${petal.y}) rotate(${petal.r}) scale(${petal.s})`}
              />
            ))}
          </g>
          <g className="bouquet-petal-inner">
            {[
              { x: 0.4, y: -2.4, r: 28, s: 0.62 },
              { x: 2.6, y: 1.6, r: 118, s: 0.58 },
              { x: -2.2, y: 1.4, r: 214, s: 0.56 },
            ].map((petal) => (
              <path
                key={`ran-in-${petal.r}`}
                d="M0 1.2 C-2.8 -0.2 -3.2 -4.4 -1.4 -7.2 C-0.2 -8.6 1.4 -8.4 2.3 -7 C3.8 -4.4 2.8 0 0 1.2 Z"
                fill={palette.highlight}
                stroke={palette.edge}
                strokeWidth="0.24"
                transform={`translate(${petal.x} ${petal.y}) rotate(${petal.r}) scale(${petal.s})`}
              />
            ))}
            <circle cx="0" cy="0" r="2.4" fill="#E8C56A" />
            <circle cx="0" cy="0" r="1.15" fill="#C9A227" />
          </g>
        </g>
      )}

      {kind === 'lisianthus' && (
        <g transform={resolvedView === 'three-quarter' ? 'rotate(-8) scale(0.92 1)' : resolvedView === 'bud' ? 'scale(0.7)' : undefined}>
          <ContactShadow palette={palette} />
          <g className="bouquet-petal-outer">
            {[0, 72, 144, 216, 288].map((angle) => (
              <path
                key={angle}
                d="M0 16.8 C-13 10.2 -15.2 -7.6 -7.6 -22.2 C-3.4 -29.2 3.6 -29.4 7.8 -22 C15.2 -7.6 12.6 10.2 0 16.8 Z"
                fill={isWhiteKind ? `url(#${coolId})` : `url(#${petalId})`}
                stroke={palette.edge}
                strokeWidth="0.52"
                transform={`rotate(${angle + (resolvedView === 'three-quarter' ? 8 : 0)})`}
              />
            ))}
          </g>
          <g className="bouquet-petal-mid">
            {[36, 108, 180, 252, 324].map((angle) => (
              <path
                key={`mid-${angle}`}
                d="M0 11.2 C-7.8 7.6 -9 -4.8 -4.4 -13.4 C-2.2 -17 2.3 -17 4.5 -13.4 C8.9 -4.8 7.7 7.6 0 11.2 Z"
                fill={`url(#${petalId})`}
                stroke={palette.edge}
                strokeWidth="0.32"
                transform={`rotate(${angle})`}
              />
            ))}
          </g>
          <g className="bouquet-petal-inner">
            {[18, 90, 162, 234, 306].map((angle) => (
              <path
                key={`in-${angle}`}
                d="M0 6.4 C-4.2 4.6 -4.8 -2.6 -2.4 -7.2 C-1.1 -9.2 1.2 -9.2 2.5 -7.2 C4.8 -2.6 4.2 4.6 0 6.4 Z"
                fill={palette.highlight}
                stroke={palette.edge}
                strokeWidth="0.24"
                transform={`rotate(${angle})`}
              />
            ))}
            <path d="M0 -3.6 C2.2 -3.6 3.5 -1.6 3.5 0.5 C3.5 2.6 1.6 4 0 4 C-1.6 4 -3.5 2.6 -3.5 0.5 C-3.5 -1.6 -2.2 -3.6 0 -3.6 Z" fill="#C9A227" />
          </g>
        </g>
      )}

      {kind === 'babys-breath' && (
        <g>
          <path d="M0 22 C-10.4 10 -16.4 2 -20.4 -10.4" fill="none" stroke={leaf.shadow} strokeWidth="1.25" />
          <path d="M0.5 22 C10.6 10 16.6 2 20.6 -8.2" fill="none" stroke={leaf.base} strokeWidth="1.05" />
          <path d="M0 20 C-2.1 6 0.5 -6 2.3 -18.2" fill="none" stroke={leaf.highlight} strokeWidth="0.7" />
          <g className="bouquet-petal-outer">
            {[
              [-20, -10],
              [-11, -2],
              [2, -18],
              [13, -8],
              [20, -6],
              [0, -4],
              [-6, 8],
              [9, 5],
            ].map(([cx, cy]) => (
              <g key={`${cx}-${cy}`} transform={`translate(${cx} ${cy})`}>
                {[0, 72, 144, 216, 288].map((angle) => (
                  <path
                    key={angle}
                    d="M0 0 C-2.3 -1.5 -2.4 -5.6 0 -6.8 C2.4 -5.6 2.3 -1.5 0 0 Z"
                    fill={isWhiteKind ? `url(#${coolId})` : palette.base}
                    stroke={palette.edge}
                    strokeWidth="0.28"
                    transform={`rotate(${angle})`}
                  />
                ))}
                <circle cx="0" cy="-0.2" r="0.7" fill={palette.highlight} />
              </g>
            ))}
          </g>
        </g>
      )}

      {kind === 'peony' && (
        <g transform={resolvedView === 'three-quarter' ? 'scale(0.9 1) rotate(-5)' : resolvedView === 'bud' ? 'scale(0.74)' : undefined}>
          <ContactShadow palette={palette} />
          <g className="bouquet-petal-outer">
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => (
              <path
                key={angle}
                d="M0 18.8 C-13 14.2 -17  -3.6 -9.6 -18.2 C-5.4 -25 5.4 -25 9.6 -18.2 C17 -3.6 13 14.2 0 18.8 Z"
                fill={angle % 60 === 0 ? `url(#${petalId})` : palette.shadow}
                stroke={palette.edge}
                strokeWidth="0.38"
                transform={`rotate(${angle + (angle % 60 === 0 ? -3 : 4)})`}
              />
            ))}
          </g>
          <g className="bouquet-petal-mid">
            {[15, 75, 135, 195, 255, 315].map((angle) => (
              <path
                key={`mid-${angle}`}
                d="M0 12.2 C-8 8.6 -10.2 -2.8 -5.6 -11.4 C-3.3 -15 3.3 -15 5.6 -11.4 C10.2 -2.8 8 8.6 0 12.2 Z"
                fill={`url(#${petalId})`}
                stroke={palette.edge}
                strokeWidth="0.3"
                transform={`rotate(${angle})`}
              />
            ))}
          </g>
          <g className="bouquet-petal-inner">
            {[30, 102, 174, 246, 318].map((angle) => (
              <path
                key={`in-${angle}`}
                d="M0 7.2 C-4.6 5.2 -5.8 -1.6 -3.2 -6.6 C-1.8 -8.8 1.8 -8.8 3.2 -6.6 C5.8 -1.6 4.6 5.2 0 7.2 Z"
                fill={palette.highlight}
                stroke={palette.edge}
                strokeWidth="0.24"
                transform={`rotate(${angle})`}
              />
            ))}
            <circle cx="0" cy="0.4" r="4.2" fill="#F0CF72" />
            <circle cx="0" cy="0.4" r="2" fill="#C9A227" />
          </g>
        </g>
      )}

      {kind === 'tulip' && (
        <g transform={resolvedView === 'three-quarter' ? 'rotate(9)' : resolvedView === 'bud' ? 'scale(0.78)' : undefined}>
          <ContactShadow palette={palette} />
          <g className="bouquet-petal-outer">
            <path d="M0 20.6 C-18.8 14.2 -20.8 -9.6 -9.4 -28 C-4.2 -35.6 4.2 -35.6 9.4 -28 C20.8 -9.6 18.8 14.2 0 20.6 Z" fill={`url(#${petalId})`} stroke={palette.edge} strokeWidth="0.58" />
          </g>
          <g className="bouquet-petal-mid">
            <path d="M-9.2 14.4 C-16.8 2.2 -13.4 -15.8 -4.2 -28 C-7.4 -8.2 -7.4 6.2 -9.2 14.4 Z" fill={palette.shadow} />
            <path d="M9.2 14.4 C16.8 2.2 13.4 -15.8 4.2 -28 C7.4 -8.2 7.4 6.2 9.2 14.4 Z" fill={palette.highlight} opacity="0.92" />
          </g>
          <g className="bouquet-petal-inner">
            <path d="M0 16.4 C-6.4 2.2 -3.4 -15.8 0 -30.6 C3.4 -15.8 6.4 2.2 0 16.4 Z" fill={palette.base} />
            <path d="M-2.6 -18.2 C-1.1 -24.2 1.7 -24.6 2.9 -18.6" fill="none" stroke={palette.highlight} strokeWidth="0.7" opacity="0.55" />
          </g>
        </g>
      )}
    </g>
  );
};

export default React.memo(TemplateBloomArt);

export const TemplateLeaf = React.memo(function TemplateLeaf({ uid }: { uid: string }) {
  const leaf = getFlowerPalette('foliage');
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={leaf.highlight} />
          <stop offset="55%" stopColor={leaf.base} />
          <stop offset="100%" stopColor={leaf.shadow} />
        </linearGradient>
      </defs>
      <path d="M0 34.2 C-18.4 22.2 -26.4 3.6 -16.2 -18.4 C-8.2 -32.4 10.2 -30.2 18.2 -14.2 C26.4 4.2 16.2 24.4 0 34.2 Z" fill={`url(#${uid}-leaf)`} stroke={leaf.edge} strokeWidth="0.7" />
      <path d="M0.2 28.4 C-2.2 12.2 0.5 -6.2 1.3 -17.4" fill="none" stroke={leaf.edge} strokeWidth="0.85" />
      <path d="M0.3 16.2 C-7.2 12.2 -12.2 6.2 -13.2 -0.8" fill="none" stroke={leaf.edge} strokeWidth="0.45" />
      <path d="M0.7 12.2 C7.2 8.2 12.2 2.2 13.2 -4.8" fill="none" stroke={leaf.edge} strokeWidth="0.45" />
      <path d="M0.4 6.2 C-5.2 3.2 -8.2 -0.8 -8.6 -5.2" fill="none" stroke={leaf.shadow} strokeWidth="0.35" />
      <path d="M0.9 2.2 C5.2 0.1 8.2 -4.2 8.7 -8.2" fill="none" stroke={leaf.shadow} strokeWidth="0.35" />
    </g>
  );
});
