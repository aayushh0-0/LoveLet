import { motion } from 'framer-motion';
import * as React from 'react';
import type { BowStyle, RibbonFinish } from '../../data/wrappingCatalog';
import type { BouquetDecorationElement, BouquetFlowerElement } from '../../store/bouquetStore';
import {
  revealPhaseReached,
  type BouquetRevealPhase,
} from '../reveal/revealSequence';
import BouquetFlowerArt from './BouquetFlowerArt';
import BouquetRibbon from './BouquetRibbon';
import DecorationArt from './DecorationArt';
import GiftTagPreview from './GiftTagPreview';
import WrappingPaper from './WrappingPaper';

export interface BouquetCompositionProps {
  flowers: BouquetFlowerElement[];
  decorations: BouquetDecorationElement[];
  wrappingId: string;
  ribbonStyleId: string;
  ribbonColor: string;
  ribbonFinish: RibbonFinish;
  bowStyle: BowStyle;
  ribbonWidth: number;
  recipientName: string;
  senderName: string;
  message: string;
  selectedFlowerId: string | null;
  selectedDecorationId: string | null;
  reducedMotion: boolean;
  interactive?: boolean;
  revealPhase?: BouquetRevealPhase;
  showCanvasGiftTag?: boolean;
  onSelectFlower?: (id: string | null) => void;
  onSelectDecoration?: (id: string | null) => void;
  onFlowerPointerDown?: (event: React.PointerEvent<HTMLButtonElement>, flower: BouquetFlowerElement) => void;
  onDecorationPointerDown?: (
    event: React.PointerEvent<HTMLButtonElement>,
    decoration: BouquetDecorationElement
  ) => void;
}

const BouquetComposition: React.FC<BouquetCompositionProps> = ({
  flowers,
  decorations,
  wrappingId,
  ribbonStyleId,
  ribbonColor,
  ribbonFinish,
  bowStyle,
  ribbonWidth,
  recipientName,
  senderName,
  message,
  selectedFlowerId,
  selectedDecorationId,
  reducedMotion,
  interactive = false,
  revealPhase,
  showCanvasGiftTag = true,
  onSelectFlower,
  onSelectDecoration,
  onFlowerPointerDown,
  onDecorationPointerDown,
}) => {
  const orderedFlowers = [...flowers].sort((a, b) => a.zIndex - b.zIndex);
  const orderedDecorations = [...decorations].sort((a, b) => a.zIndex - b.zIndex);
  const revealing = Boolean(revealPhase);
  const showFlowers = !revealing || reducedMotion || revealPhaseReached(revealPhase!, 'flowers');
  const showWrapping = !revealing || reducedMotion || revealPhaseReached(revealPhase!, 'wrapping');
  const showRibbon = !revealing || reducedMotion || revealPhaseReached(revealPhase!, 'ribbon');
  const showBow = !revealing || reducedMotion || revealPhaseReached(revealPhase!, 'bow');
  const showDecorations = !revealing || reducedMotion || revealPhaseReached(revealPhase!, 'wrapping');
  const flowersSettled = !revealing || reducedMotion || revealPhaseReached(revealPhase!, 'flowers');

  return (
    <div
      data-testid="bouquet-composition"
      data-wrapping={wrappingId}
      data-reveal-phase={revealPhase ?? 'studio'}
      className="bouquet-composition"
    >
      {showWrapping && (
        <motion.div
          key={wrappingId}
          className={`bouquet-wrapping-layer${revealing ? ' is-revealing' : ''}`}
          initial={reducedMotion || !revealing ? false : { opacity: 0.2, clipPath: 'inset(100% 8% 0 8%)' }}
          animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
          transition={{ duration: reducedMotion ? 0.01 : revealing ? 0.85 : 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          <WrappingPaper wrappingId={wrappingId} />
        </motion.div>
      )}

      {flowers.length === 0 && decorations.length === 0 && (
        <div className="bouquet-empty">
          <div>
            <p className="font-serif-editorial text-[26px] text-[#741B20]">A blank bouquet</p>
            <p className="mt-2 max-w-sm font-headline text-[16px] leading-relaxed text-[#5A4033]">
              Add flowers from the palette, then drag them into place.
            </p>
          </div>
        </div>
      )}

      {showFlowers &&
        orderedFlowers.map((flower, index) => {
          const selected = flower.id === selectedFlowerId;
          const scatterX = ((index % 5) - 2) * 9;
          const scatterY = 16 + (index % 3) * 7;
          return (
            <motion.button
              key={flower.id}
              type="button"
              data-testid="bouquet-flower"
              data-flower-id={flower.id}
              data-selected={selected ? 'true' : 'false'}
              className="bouquet-flower"
              aria-label={`Select ${flower.type} flower`}
              aria-pressed={selected}
              aria-hidden={!interactive}
              disabled={!interactive}
              tabIndex={interactive ? 0 : -1}
              initial={
                revealing && !reducedMotion
                  ? {
                      left: `${Math.min(90, Math.max(10, flower.x + scatterX))}%`,
                      top: `${Math.min(88, flower.y + scatterY)}%`,
                      opacity: 0,
                    }
                  : false
              }
              animate={{
                left: `${flower.x}%`,
                top: `${flowersSettled ? flower.y : Math.min(88, flower.y + scatterY)}%`,
                opacity: 1,
              }}
              transition={{
                duration: reducedMotion ? 0.01 : revealing ? 0.9 : 0.24,
                delay: revealing && !reducedMotion ? index * 0.06 : 0,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                zIndex: flower.zIndex,
                transform: `translate(-50%, -50%) rotate(${flower.rotation}deg) scaleX(${flower.flipX ? -1 : 1}) scale(${flower.scale})`,
              }}
              onPointerDown={(event) => onFlowerPointerDown?.(event, flower)}
              onClick={(event) => {
                event.stopPropagation();
                onSelectFlower?.(flower.id);
              }}
            >
              <motion.span
                className="block"
                initial={reducedMotion || revealing ? false : { opacity: 0, scale: 0.86 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <BouquetFlowerArt type={flower.type} color={flower.color} size={132} />
              </motion.span>
            </motion.button>
          );
        })}

      {showDecorations &&
        orderedDecorations.map((decoration) => {
          const selected = decoration.id === selectedDecorationId;
          return (
            <button
              key={decoration.id}
              type="button"
              data-testid="bouquet-decoration"
              data-decoration-id={decoration.id}
              data-selected={selected ? 'true' : 'false'}
              className="bouquet-decoration"
              aria-label={`Select ${decoration.type} decoration`}
              aria-pressed={selected}
              aria-hidden={!interactive}
              disabled={!interactive}
              tabIndex={interactive ? 0 : -1}
              style={{
                left: `${decoration.x}%`,
                top: `${decoration.y}%`,
                zIndex: decoration.zIndex,
                transform: `translate(-50%, -50%) rotate(${decoration.rotation}deg) scale(${decoration.scale})`,
              }}
              onPointerDown={(event) => onDecorationPointerDown?.(event, decoration)}
              onClick={(event) => {
                event.stopPropagation();
                onSelectDecoration?.(decoration.id);
              }}
            >
              <motion.span
                className="block"
                initial={reducedMotion ? false : { opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: reducedMotion ? 0.01 : 0.2 }}
              >
                <DecorationArt type={decoration.type} />
              </motion.span>
            </button>
          );
        })}

      {showRibbon && (
        <BouquetRibbon
          flowers={flowers}
          color={ribbonColor}
          finish={ribbonFinish}
          bowStyle={bowStyle}
          width={ribbonWidth}
          ribbonStyleId={ribbonStyleId}
          reducedMotion={reducedMotion}
          showWrap={showRibbon}
          showBow={showBow}
          revealMotion={revealing}
        />
      )}

      {showCanvasGiftTag && (
        <GiftTagPreview
          recipientName={recipientName}
          senderName={senderName}
          message={message}
          reducedMotion={reducedMotion}
        />
      )}
    </div>
  );
};

export default React.memo(BouquetComposition);
