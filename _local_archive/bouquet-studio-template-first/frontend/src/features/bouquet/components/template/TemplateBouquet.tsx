import * as React from 'react';
import { BOUQUET_MOTION, type BouquetMotionLevel } from '../../data/templates/motion';
import { getBouquetTemplate, resolveTemplateDesign } from '../../data/templates/registry';
import type { TagStyle } from '../../data/templates/types';
import { useBouquetMotion } from '../../hooks/useBouquetMotion';
import { TemplateBouquetDrawing, petalTint } from './templateBouquetDrawing';

export interface TemplateBouquetProps {
  templateId: string;
  flowerColor: string;
  wrappingId: string;
  ribbonId: string;
  tagStyle: TagStyle | string;
  recipientName: string;
  senderName: string;
  message: string;
  showTag?: boolean;
  className?: string;
  title?: string;
  motionLevel?: BouquetMotionLevel;
  paused?: boolean;
  playEntrance?: boolean;
  revealPhase?: string;
}

let templateBouquetInstance = 0;

const TemplateBouquet: React.FC<TemplateBouquetProps> = ({
  templateId,
  flowerColor,
  wrappingId,
  ribbonId,
  tagStyle,
  recipientName,
  senderName,
  message,
  showTag = true,
  className,
  title,
  motionLevel = 'gentle',
  paused = false,
  playEntrance = false,
  revealPhase,
}) => {
  const reactId = React.useId().replace(/:/g, '');
  const instanceRef = React.useRef<number | null>(null);
  if (instanceRef.current === null) {
    templateBouquetInstance += 1;
    instanceRef.current = templateBouquetInstance;
  }
  const uid = `tb${instanceRef.current}${reactId}`;
  const template = getBouquetTemplate(templateId);
  const design = resolveTemplateDesign(template, { flowerColor, wrappingId, ribbonId, tagStyle });
  const motion = useBouquetMotion(motionLevel, paused);
  const accessibleName = title ?? `${template.name} bouquet${recipientName ? ` for ${recipientName}` : ''}`;
  const enteredRef = React.useRef(false);
  const designKey = `${design.flowerColor}|${design.wrappingId}|${design.ribbonId}`;
  const [shownKey, setShownKey] = React.useState(designKey);
  const [outgoing, setOutgoing] = React.useState<{
    flowerColor: string;
    wrappingId: string;
    ribbonId: string;
  } | null>(null);

  React.useEffect(() => {
    if (designKey === shownKey) return undefined;
    if (motion.prefersReducedMotion) {
      setOutgoing(null);
      setShownKey(designKey);
      return undefined;
    }
    setOutgoing({
      flowerColor: shownKey.split('|')[0],
      wrappingId: shownKey.split('|')[1],
      ribbonId: shownKey.split('|')[2],
    });
    setShownKey(designKey);
    const timer = window.setTimeout(() => setOutgoing(null), BOUQUET_MOTION.response.crossfadeMs);
    return () => window.clearTimeout(timer);
  }, [designKey, motion.prefersReducedMotion, shownKey]);

  React.useEffect(() => {
    enteredRef.current = true;
  }, []);

  const allowIdle = !motion.motionOff && motionLevel !== 'minimal' && !playEntrance;

  return (
    <figure
      ref={motion.setRoot}
      className={`${className ?? ''} template-bouquet-figure ${motion.motionOff ? 'is-motion-off' : ''} ${allowIdle ? 'is-idle' : ''}`}
      data-testid="template-bouquet"
      data-template={template.id}
      data-wrapping={design.wrappingId}
      data-ribbon={design.ribbonId}
      data-motion={motionLevel}
      data-entered={enteredRef.current ? 'true' : 'false'}
      data-reveal-phase={revealPhase}
    >
      <div className={`template-bouquet-stage ${outgoing ? 'is-crossfading' : ''}`}>
        {motion.drift && (
          <div className="template-petal-drift" aria-hidden="true">
            {Array.from({ length: Math.min(2, BOUQUET_MOTION.idle.maxPetals) }, (_, index) => (
              <span
                key={index}
                className="template-petal-drift-item"
                style={{
                  left: `${22 + index * 38}%`,
                  animationDelay: `${index * 2400}ms`,
                  background: petalTint(template.id, design.flowerColor),
                }}
              />
            ))}
          </div>
        )}
        {outgoing && (
          <div className="template-bouquet-crossfade is-outgoing" aria-hidden="true">
            <TemplateBouquetDrawing
              templateId={template.id}
              flowerColor={outgoing.flowerColor}
              wrappingId={outgoing.wrappingId}
              ribbonId={outgoing.ribbonId}
              uid={`${uid}-out`}
            />
          </div>
        )}
        <div className="template-bouquet-crossfade is-incoming">
          <TemplateBouquetDrawing
            templateId={template.id}
            flowerColor={design.flowerColor}
            wrappingId={design.wrappingId}
            ribbonId={design.ribbonId}
            uid={uid}
            accessibleName={accessibleName}
          />
        </div>
      </div>

      {showTag && (recipientName || senderName) && (
        <figcaption className={`template-gift-tag template-gift-tag-${design.tagStyle}`} data-testid="template-gift-tag">
          <span className="template-gift-tag-string" aria-hidden="true" />
          {recipientName && <span>To {recipientName}</span>}
          {senderName && <span>From {senderName}</span>}
        </figcaption>
      )}
      {showTag && message && (
        <p className={`template-message-card template-message-${design.tagStyle}`} data-testid="template-message-card">
          {message}
        </p>
      )}
    </figure>
  );
};

export default React.memo(TemplateBouquet);

export function petalColorForTemplate(templateId: string, flowerColor: string): string {
  return petalTint(templateId, flowerColor);
}
