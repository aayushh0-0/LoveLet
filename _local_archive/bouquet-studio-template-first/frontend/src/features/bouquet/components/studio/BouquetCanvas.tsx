import * as React from 'react';
import type { BowStyle, RibbonFinish } from '../../data/wrappingCatalog';
import { useCompositionSize } from '../../hooks/useCompositionSize';
import type { BouquetDecorationElement, BouquetFlowerElement } from '../../store/bouquetStore';
import BouquetComposition from './BouquetComposition';

interface BouquetCanvasProps {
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
  onSelectFlower: (id: string | null) => void;
  onSelectDecoration: (id: string | null) => void;
  onMoveFlower: (id: string, x: number, y: number, recordHistory?: boolean) => void;
  onMoveDecoration: (id: string, x: number, y: number, recordHistory?: boolean) => void;
}

interface DragState {
  kind: 'flower' | 'decoration';
  id: string;
  startClientX: number;
  startClientY: number;
  originX: number;
  originY: number;
  moved: boolean;
}

const BouquetCanvas: React.FC<BouquetCanvasProps> = ({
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
  onSelectFlower,
  onSelectDecoration,
  onMoveFlower,
  onMoveDecoration,
}) => {
  const canvasRef = React.useRef<HTMLDivElement>(null);
  const dragRef = React.useRef<DragState | null>(null);
  useCompositionSize(canvasRef, 'studio');

  const applyPointerMove = React.useCallback(
    (clientX: number, clientY: number) => {
      const drag = dragRef.current;
      const canvas = canvasRef.current;
      if (!drag || !canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nextX = drag.originX + ((clientX - drag.startClientX) / rect.width) * 100;
      const nextY = drag.originY + ((clientY - drag.startClientY) / rect.height) * 100;
      const startedMoving =
        !drag.moved && (Math.abs(nextX - drag.originX) > 0.2 || Math.abs(nextY - drag.originY) > 0.2);
      const move = drag.kind === 'flower' ? onMoveFlower : onMoveDecoration;
      if (startedMoving) {
        drag.moved = true;
        move(drag.id, nextX, nextY, true);
        return;
      }
      if (drag.moved) {
        move(drag.id, nextX, nextY, false);
      }
    },
    [onMoveDecoration, onMoveFlower]
  );

  React.useEffect(() => {
    const handleMove = (event: PointerEvent) => {
      applyPointerMove(event.clientX, event.clientY);
    };
    const handleUp = () => {
      dragRef.current = null;
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [applyPointerMove]);

  const startDrag = (
    event: React.PointerEvent<HTMLButtonElement>,
    kind: DragState['kind'],
    id: string,
    originX: number,
    originY: number
  ) => {
    event.preventDefault();
    event.stopPropagation();
    if (kind === 'flower') onSelectFlower(id);
    else onSelectDecoration(id);
    dragRef.current = {
      kind,
      id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      originX,
      originY,
      moved: false,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // jsdom and some browsers may not support pointer capture.
    }
  };

  return (
    <div
      ref={canvasRef}
      data-testid="bouquet-canvas"
      className="bouquet-panel bouquet-canvas"
      onPointerDown={() => {
        onSelectFlower(null);
        onSelectDecoration(null);
      }}
    >
      <BouquetComposition
        flowers={flowers}
        decorations={decorations}
        wrappingId={wrappingId}
        ribbonStyleId={ribbonStyleId}
        ribbonColor={ribbonColor}
        ribbonFinish={ribbonFinish}
        bowStyle={bowStyle}
        ribbonWidth={ribbonWidth}
        recipientName={recipientName}
        senderName={senderName}
        message={message}
        selectedFlowerId={selectedFlowerId}
        selectedDecorationId={selectedDecorationId}
        reducedMotion={reducedMotion}
        interactive
        onSelectFlower={onSelectFlower}
        onSelectDecoration={onSelectDecoration}
        onFlowerPointerDown={(event, flower) => startDrag(event, 'flower', flower.id, flower.x, flower.y)}
        onDecorationPointerDown={(event, decoration) =>
          startDrag(event, 'decoration', decoration.id, decoration.x, decoration.y)
        }
      />
    </div>
  );
};

export default BouquetCanvas;
