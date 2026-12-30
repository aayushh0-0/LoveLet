import * as React from 'react';
import { getFlowerPalette, getRibbonStyle, getWrappingStyle } from '../../data/templates/catalog';
import { getBouquetTemplate, resolveTemplateDesign } from '../../data/templates/registry';
import type { WrappingStyle } from '../../data/templates/types';
import TemplateBloomArt, { TemplateLeaf } from './TemplateBloomArt';

export type BouquetArtSlice =
  | 'all'
  | 'wrap-back'
  | 'stems'
  | 'blooms'
  | 'wrap-left'
  | 'wrap-right'
  | 'wrap-front'
  | 'ribbon-band'
  | 'ribbon-bow';

export function wrapPath(tieX: number, tieY: number, waist: number, inset = 0): string {
  const mouth = 128 - inset;
  const top = tieY - 98 + inset * 0.2;
  const hem = 42 - inset * 0.3;
  return [
    `M${tieX - mouth} ${top}`,
    `C${tieX - mouth - 10} ${top + 38} ${tieX - waist - 12} ${tieY - 16} ${tieX - waist} ${tieY}`,
    `C${tieX - waist + 6} ${tieY + 62} ${tieX - hem - 10} 524 ${tieX - hem} 546`,
    `Q${tieX} 556 ${tieX + hem} 546`,
    `C${tieX + hem + 10} 524 ${tieX + waist - 6} ${tieY + 62} ${tieX + waist} ${tieY}`,
    `C${tieX + waist + 12} ${tieY - 16} ${tieX + mouth + 10} ${top + 38} ${tieX + mouth} ${top}`,
    `C${tieX + 70} ${top - 26} ${tieX - 70} ${top - 26} ${tieX - mouth} ${top}`,
    'Z',
  ].join(' ');
}

function wrapTexture(wrap: WrappingStyle) {
  if (wrap.id === 'ivory-parchment' || wrap.id === 'gold-cream') {
    return (
      <g opacity="0.2" aria-hidden="true">
        {Array.from({ length: 11 }, (_, index) => (
          <path
            key={index}
            d={`M${116 + index * 16} 262 C${128 + index * 15} 340 ${124 + index * 16} 430 ${118 + index * 16} 542`}
            fill="none"
            stroke={wrap.edge}
            strokeWidth="0.55"
          />
        ))}
      </g>
    );
  }
  if (wrap.id === 'natural-kraft') {
    return (
      <g opacity="0.28" aria-hidden="true">
        {Array.from({ length: 16 }, (_, index) => (
          <path
            key={index}
            d={`M${128 + (index % 8) * 18} ${296 + Math.floor(index / 8) * 88} l${9 + (index % 3)} ${20}`}
            stroke={wrap.edge}
            strokeWidth="0.7"
          />
        ))}
      </g>
    );
  }
  if (wrap.id === 'sage-linen') {
    return (
      <g opacity="0.18" aria-hidden="true">
        {Array.from({ length: 14 }, (_, index) => (
          <path key={`h-${index}`} d={`M118 ${276 + index * 18} H282`} stroke={wrap.edge} strokeWidth="0.4" />
        ))}
        {Array.from({ length: 9 }, (_, index) => (
          <path key={`v-${index}`} d={`M${138 + index * 16} 268 V542`} stroke={wrap.edge} strokeWidth="0.35" />
        ))}
      </g>
    );
  }
  if (wrap.id === 'midnight-teal') {
    return (
      <g aria-hidden="true">
        <path d="M148 278 C188 302 222 304 260 276" fill="none" stroke="#7DE8E8" strokeOpacity="0.16" strokeWidth="10" />
        <path d="M156 292 C196 308 214 308 248 290" fill="none" stroke="#C9A86A" strokeOpacity="0.16" strokeWidth="1.6" />
      </g>
    );
  }
  return (
    <g opacity="0.16" aria-hidden="true">
      <path d={wrapPath(wrap.tieX, wrap.tieY, wrap.waistWidth)} fill="#FFF7F8" />
      <path d="M150 286 C190 304 214 304 252 284" fill="none" stroke="#FFFDF8" strokeWidth="8" opacity="0.35" />
    </g>
  );
}

export function bloomColorFor(
  templateId: string,
  designFlowerColor: string,
  allowedCount: number,
  bloomColorKey?: string
) {
  if (allowedCount > 0) return designFlowerColor;
  if (bloomColorKey) return bloomColorKey;
  if (templateId === 'sunshine') return 'sunflower';
  return designFlowerColor;
}

export function clusterBloomIds(templateId: string, bloomIds: string[]): string[][] {
  if (templateId !== 'lavender-dream') {
    return bloomIds.map((id) => [id]);
  }
  const groups = [
    ['lav-4', 'lav-8'],
    ['lav-2', 'lav-10'],
    ['lav-1', 'lav-6', 'lav-12'],
    ['lav-3', 'lav-7', 'lav-11'],
    ['lav-5', 'lav-9'],
  ];
  return groups
    .map((group) => group.filter((id) => bloomIds.includes(id)))
    .filter((group) => group.length > 0);
}

interface TemplateBouquetDrawingProps {
  templateId: string;
  flowerColor: string;
  wrappingId: string;
  ribbonId: string;
  uid: string;
  accessibleName?: string;
  slice?: BouquetArtSlice;
  bloomIds?: string[];
  includeStems?: boolean;
}

export const TemplateBouquetDrawing = React.memo(function TemplateBouquetDrawing({
  templateId,
  flowerColor,
  wrappingId,
  ribbonId,
  uid,
  accessibleName,
  slice = 'all',
  bloomIds,
  includeStems = true,
}: TemplateBouquetDrawingProps) {
  const template = getBouquetTemplate(templateId);
  const design = resolveTemplateDesign(template, { flowerColor, wrappingId, ribbonId });
  const wrap = getWrappingStyle(design.wrappingId);
  const ribbon = getRibbonStyle(design.ribbonId);
  const clipId = `${uid}-wrap-clip`;
  const wrapFill = `${uid}-wrap-fill`;
  const wrapShade = `${uid}-wrap-shade`;
  const wrapBack = `${uid}-wrap-back`;
  const ribbonFill = `${uid}-ribbon-fill`;
  const ribbonBack = `${uid}-ribbon-back`;
  const flowerShadow = `${uid}-flower-shadow`;
  const silhouette = wrapPath(wrap.tieX, wrap.tieY, wrap.waistWidth);
  const backSilhouette = wrapPath(wrap.tieX, wrap.tieY, wrap.waistWidth + 8, -6);
  const bandLeft = wrap.tieX - wrap.waistWidth + 2;
  const bandRight = wrap.tieX + wrap.waistWidth - 2;
  const show = (name: BouquetArtSlice) => slice === 'all' || slice === name;

  const nearestLeaves = (bloomId: string, x: number) =>
    template.foliage.filter((item) => {
      const nearest = template.blooms.reduce((best, bloom) =>
        Math.abs(bloom.x - item.x) < Math.abs(best.x - item.x) ? bloom : best
      );
      return nearest.id === bloomId && Math.abs(item.x - x) < 90;
    });

  const selectedBlooms = template.blooms.filter((bloom) => !bloomIds || bloomIds.includes(bloom.id));
  const backBlooms = selectedBlooms.filter((bloom) => bloom.layer === 'back');
  const frontBlooms = selectedBlooms.filter((bloom) => bloom.layer === 'front');

  const renderStem = (bloom: (typeof template.blooms)[number]) => {
    const attached = nearestLeaves(bloom.id, bloom.x);
    return (
      <g key={`stem-${bloom.id}`} className="bouquet-stem-group">
        <path
          d={`M${bloom.x} ${bloom.y + 16} C${bloom.x + (wrap.tieX - bloom.x) * 0.22} ${bloom.y + 92} ${wrap.tieX - 1.4} ${wrap.tieY - 28} ${wrap.tieX} ${wrap.tieY + 54}`}
          fill="none"
          stroke="#1E3F2C"
          strokeWidth="3.1"
          strokeLinecap="round"
        />
        <path
          d={`M${bloom.x + 0.9} ${bloom.y + 16} C${bloom.x + 0.9 + (wrap.tieX - bloom.x) * 0.22} ${bloom.y + 92} ${wrap.tieX - 0.4} ${wrap.tieY - 28} ${wrap.tieX + 0.8} ${wrap.tieY + 54}`}
          fill="none"
          stroke="#6AA06A"
          strokeWidth="0.85"
          strokeLinecap="round"
          opacity="0.7"
        />
        {attached
          .filter((item) => item.layer === 'back')
          .map((item) => (
            <g key={item.id} transform={`translate(${item.x} ${item.y}) rotate(${item.rotation}) scale(${item.scale})`}>
              <TemplateLeaf uid={`${uid}-${item.id}`} />
            </g>
          ))}
        {attached
          .filter((item) => item.layer === 'front')
          .map((item) => (
            <g key={item.id} transform={`translate(${item.x} ${item.y}) rotate(${item.rotation}) scale(${item.scale})`}>
              <TemplateLeaf uid={`${uid}-${item.id}-front`} />
            </g>
          ))}
      </g>
    );
  };

  const renderBloom = (bloom: (typeof template.blooms)[number]) => (
    <g
      key={bloom.id}
      data-testid="template-bloom"
      data-bloom-id={bloom.id}
      data-kind={bloom.kind}
      data-x={String(bloom.x)}
      data-y={String(bloom.y)}
      data-flower-color={bloomColorFor(template.id, design.flowerColor, template.allowedFlowerColors.length, bloom.colorKey)}
      transform={`translate(${bloom.x} ${bloom.y}) rotate(${bloom.rotation}) scale(${bloom.scale})`}
    >
      <g className="bouquet-bloom-head">
        <TemplateBloomArt
          kind={bloom.kind}
          colorKey={bloomColorFor(template.id, design.flowerColor, template.allowedFlowerColors.length, bloom.colorKey)}
          uid={`${uid}-${bloom.id}`}
          bloomId={bloom.id}
        />
      </g>
    </g>
  );

  return (
    <svg
      viewBox="0 0 400 560"
      role={accessibleName ? 'img' : 'presentation'}
      aria-label={accessibleName || undefined}
      aria-hidden={accessibleName ? undefined : true}
      className="template-bouquet-svg"
    >
      <defs>
        <linearGradient id={wrapFill} x1="0" y1="0" x2="0.18" y2="1">
          <stop offset="0%" stopColor={wrap.paper} />
          <stop offset="100%" stopColor={wrap.paperDeep} />
        </linearGradient>
        <linearGradient id={wrapBack} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={wrap.paperDeep} />
          <stop offset="100%" stopColor={wrap.paperDeep} stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={wrapShade} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={wrap.paperDeep} stopOpacity="0.42" />
          <stop offset="46%" stopColor={wrap.paper} stopOpacity="0" />
          <stop offset="100%" stopColor={wrap.paperDeep} stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={ribbonFill} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={ribbon.palette.shadow} />
          <stop offset="22%" stopColor={ribbon.palette.base} />
          <stop offset="50%" stopColor={ribbon.palette.highlight} />
          <stop offset="78%" stopColor={ribbon.palette.base} />
          <stop offset="100%" stopColor={ribbon.palette.shadow} />
        </linearGradient>
        <linearGradient id={ribbonBack} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={ribbon.palette.shadow} />
          <stop offset="100%" stopColor={ribbon.palette.base} />
        </linearGradient>
        <radialGradient id={flowerShadow} cx="42%" cy="36%" r="62%">
          <stop offset="0%" stopColor="#041012" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#041012" stopOpacity="0" />
        </radialGradient>
        <clipPath id={clipId}>
          <path d={silhouette} />
        </clipPath>
      </defs>

      {show('wrap-back') && (
        <g data-layer="wrap-back" opacity={wrap.id === 'blush-tissue' ? 0.94 : 1}>
          <ellipse cx={wrap.tieX + 8} cy={548} rx={54} ry={8} fill="#041012" opacity="0.28" />
          <path d={backSilhouette} fill={`url(#${wrapBack})`} stroke={wrap.edge} strokeWidth="1.15" />
          <path d={silhouette} fill={`url(#${wrapFill})`} stroke={wrap.edge} strokeWidth="1.4" />
          <path d={silhouette} fill={`url(#${wrapShade})`} />
          <path
            d={`M${wrap.tieX - 118} ${wrap.tieY - 92} C${wrap.tieX - 70} ${wrap.tieY - 118} ${wrap.tieX + 70} ${wrap.tieY - 118} ${wrap.tieX + 118} ${wrap.tieY - 92}`}
            fill="none"
            stroke={wrap.paper}
            strokeWidth="7"
            strokeOpacity="0.55"
          />
          <g clipPath={`url(#${clipId})`}>{wrapTexture(wrap)}</g>
          {wrap.id === 'gold-cream' && (
            <path d={silhouette} fill="none" stroke="#C9A86A" strokeWidth="2.4" opacity="0.72" />
          )}
        </g>
      )}

      {show('stems') && includeStems && selectedBlooms.map(renderStem)}

      {show('blooms') && (
        <>
          {backBlooms.map(renderBloom)}
          {frontBlooms.map(renderBloom)}
        </>
      )}

      {show('wrap-left') && (
        <g data-layer="wrap-left" clipPath={slice === 'all' ? `url(#${clipId})` : undefined}>
          <path
            d={`M${wrap.tieX - 122} ${wrap.tieY - 96} C${wrap.tieX - 86} ${wrap.tieY - 28} ${wrap.tieX - 58} ${wrap.tieY + 16} ${wrap.tieX - 18} ${wrap.tieY + 28} L${wrap.tieX - 10} ${wrap.tieY - 78} Z`}
            fill={wrap.paperDeep}
            opacity="0.82"
          />
          <path
            d={`M${wrap.tieX - 108} ${wrap.tieY - 88} C${wrap.tieX - 78} ${wrap.tieY - 36} ${wrap.tieX - 52} ${wrap.tieY + 4} ${wrap.tieX - 22} ${wrap.tieY + 18}`}
            fill="none"
            stroke={wrap.edge}
            strokeOpacity="0.34"
            strokeWidth="1.2"
          />
        </g>
      )}

      {show('wrap-right') && (
        <g data-layer="wrap-right" clipPath={slice === 'all' ? `url(#${clipId})` : undefined}>
          <path
            d={`M${wrap.tieX + 122} ${wrap.tieY - 96} C${wrap.tieX + 86} ${wrap.tieY - 28} ${wrap.tieX + 58} ${wrap.tieY + 16} ${wrap.tieX + 18} ${wrap.tieY + 28} L${wrap.tieX + 10} ${wrap.tieY - 78} Z`}
            fill={wrap.paper}
            opacity="0.92"
          />
          <path
            d={`M${wrap.tieX + 108} ${wrap.tieY - 88} C${wrap.tieX + 78} ${wrap.tieY - 36} ${wrap.tieX + 52} ${wrap.tieY + 4} ${wrap.tieX + 22} ${wrap.tieY + 18}`}
            fill="none"
            stroke="#FFF8EC"
            strokeOpacity="0.22"
            strokeWidth="1.3"
          />
        </g>
      )}

      {show('wrap-front') && (
        <>
          <ellipse cx={wrap.tieX - 6} cy={wrap.tieY - 78} rx="82" ry="28" fill={`url(#${flowerShadow})`} />
          <g data-layer="wrap-front" clipPath={slice === 'all' ? `url(#${clipId})` : undefined}>
            <path
              d={`M${wrap.tieX - 108} ${wrap.tieY - 84} C${wrap.tieX - 62} ${wrap.tieY + 22} ${wrap.tieX + 62} ${wrap.tieY + 22} ${wrap.tieX + 108} ${wrap.tieY - 84} L${wrap.tieX + 78} ${wrap.tieY - 46} C${wrap.tieX + 32} ${wrap.tieY + 10} ${wrap.tieX - 32} ${wrap.tieY + 10} ${wrap.tieX - 78} ${wrap.tieY - 46} Z`}
              fill={`url(#${wrapFill})`}
              opacity="0.98"
            />
            <path
              d={`M${wrap.tieX - 86} ${wrap.tieY - 70} C${wrap.tieX - 40} ${wrap.tieY - 18} ${wrap.tieX - 18} ${wrap.tieY + 8} ${wrap.tieX - 8} ${wrap.tieY + 36}`}
              fill="none"
              stroke={wrap.paperDeep}
              strokeOpacity="0.45"
              strokeWidth="1.6"
            />
            <path
              d={`M${wrap.tieX + 86} ${wrap.tieY - 70} C${wrap.tieX + 40} ${wrap.tieY - 18} ${wrap.tieX + 18} ${wrap.tieY + 8} ${wrap.tieX + 8} ${wrap.tieY + 36}`}
              fill="none"
              stroke={wrap.edge}
              strokeOpacity="0.28"
              strokeWidth="1.2"
            />
            <path
              d={`M${wrap.tieX - 104} ${wrap.tieY - 82} C${wrap.tieX - 56} ${wrap.tieY - 72} ${wrap.tieX + 56} ${wrap.tieY - 72} ${wrap.tieX + 104} ${wrap.tieY - 82}`}
              fill="none"
              stroke={wrap.edge}
              strokeOpacity="0.5"
              strokeWidth="1.4"
            />
            <path
              d={`M${wrap.tieX - 18} ${wrap.tieY - 70} C${wrap.tieX - 8} ${wrap.tieY - 18} ${wrap.tieX + 10} ${wrap.tieY + 24} ${wrap.tieX + 4} ${wrap.tieY + 86}`}
              fill="none"
              stroke={wrap.paperDeep}
              strokeOpacity="0.28"
              strokeWidth="1.1"
            />
          </g>
        </>
      )}

      {show('ribbon-band') && (
        <g clipPath={slice === 'all' ? `url(#${clipId})` : undefined} data-testid="template-ribbon-band" data-layer="ribbon">
          <path
            d={`M${bandLeft} ${wrap.tieY + 14} C${wrap.tieX - 36} ${wrap.tieY + 30} ${wrap.tieX + 36} ${wrap.tieY + 30} ${bandRight} ${wrap.tieY + 14} L${bandRight} ${wrap.tieY + 22} C${wrap.tieX + 36} ${wrap.tieY + 40} ${wrap.tieX - 36} ${wrap.tieY + 40} ${bandLeft} ${wrap.tieY + 22} Z`}
            fill={`url(#${ribbonBack})`}
            opacity="0.9"
          />
          <path
            d={`M${bandLeft} ${wrap.tieY - 12} C${wrap.tieX - 36} ${wrap.tieY + 10} ${wrap.tieX + 36} ${wrap.tieY + 10} ${bandRight} ${wrap.tieY - 12} L${bandRight} ${wrap.tieY + 16} C${wrap.tieX + 36} ${wrap.tieY + 34} ${wrap.tieX - 36} ${wrap.tieY + 34} ${bandLeft} ${wrap.tieY + 16} Z`}
            fill={`url(#${ribbonFill})`}
            stroke={ribbon.palette.edge}
            strokeWidth="0.8"
          />
          <path
            d={`M${bandLeft + 6} ${wrap.tieY - 1} C${wrap.tieX - 28} ${wrap.tieY + 16} ${wrap.tieX + 28} ${wrap.tieY + 16} ${bandRight - 6} ${wrap.tieY - 1}`}
            fill="none"
            stroke={ribbon.palette.highlight}
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
        </g>
      )}

      {show('ribbon-bow') && (
        <g data-testid="template-bow" data-layer="bow" transform={`translate(${wrap.tieX} ${wrap.tieY + 1})`}>
          <ellipse cx="2" cy="14" rx="18" ry="7" fill="#041012" opacity="0.22" />
          <path d="M-8 16 C-14 34 -28 52 -30 64 L-18 58 C-16 50 -10 40 -4 34 Z" fill={ribbon.palette.shadow} />
          <path d="M-7 18 C-12 36 -22 52 -24 60 L-16 56 C-14 48 -10 38 -4 32 Z" fill={ribbon.palette.base} opacity="0.82" />
          <path d="M8 16 C14 34 28 54 32 66 L20 59 C16 50 10 40 4 34 Z" fill={ribbon.palette.base} />
          <path d="M9 18 C14 36 24 52 26 60 L18 56 C15 48 11 38 5 32 Z" fill={ribbon.palette.highlight} opacity="0.36" />
          <path d="M-9 4 C-38 -28 -64 -14 -58 14 C-54 36 -22 28 -9 12 Z" fill={ribbon.palette.base} stroke={ribbon.palette.edge} strokeWidth="0.8" />
          <path d="M-14 6 C-32 -10 -48 -4 -46 12 C-44 26 -24 20 -14 12 Z" fill={ribbon.palette.shadow} opacity="0.55" />
          <path d="M-22 -4 C-34 -10 -42 -2 -36 10" fill="none" stroke={ribbon.palette.highlight} strokeWidth="1.1" opacity="0.42" />
          <path d="M9 4 C38 -28 64 -14 58 14 C54 36 22 28 9 12 Z" fill={ribbon.palette.base} stroke={ribbon.palette.edge} strokeWidth="0.8" />
          <path d="M14 6 C32 -10 48 -4 46 12 C44 26 24 20 14 12 Z" fill={ribbon.palette.highlight} opacity="0.4" />
          <path d="M0 -4 C7 -4 11.4 1.2 11.4 7.2 C11.4 13.2 7 17.2 0 17.2 C-7 17.2 -11.4 13.2 -11.4 7.2 C-11.4 1.2 -7 -4 0 -4 Z" fill={ribbon.palette.base} stroke={ribbon.palette.edge} strokeWidth="0.8" />
          <path d="M0 0.6 C3.4 0.6 5.6 2.8 5.6 6.2 C5.6 9.4 3.4 11.6 0 11.6 C-3.4 11.6 -5.6 9.4 -5.6 6.2 C-5.6 2.8 -3.4 0.6 0 0.6 Z" fill={ribbon.palette.highlight} opacity="0.48" />
          <path d="M-4.4 8.6 C-2 13 3.4 13 5.4 8.6" fill="none" stroke={ribbon.palette.shadow} strokeWidth="0.75" />
        </g>
      )}
    </svg>
  );
});

export function petalTint(templateId: string, flowerColor: string): string {
  if (templateId === 'sunshine') return getFlowerPalette('sunflower').base;
  if (templateId === 'lavender-dream') return getFlowerPalette(flowerColor).base;
  if (templateId === 'pure-bloom') return getFlowerPalette(flowerColor).base;
  if (templateId === 'spring-garden') return getFlowerPalette('spring-rose').base;
  return getFlowerPalette(flowerColor).base;
}
