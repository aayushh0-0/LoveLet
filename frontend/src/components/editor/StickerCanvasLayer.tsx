import * as React from 'react';
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpFromLine,
  ChevronsDown,
  ChevronsUp,
  Copy,
  FlipHorizontal2,
  FlipVertical2,
  Layers,
  LocateFixed,
  Lock,
  RotateCw,
  Trash2,
  Unlock,
} from 'lucide-react';
import type { ElementLayerPosition, LetterElement } from '@letters/shared';
import {
  clampStickerBounds,
  findDecorativeAsset,
  normalizeRotationDegrees,
  REFERENCE_SHEET_ASPECT,
} from './elementsCatalog';

export interface StickerTransformPatch {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  rotation?: number;
  containerAspectWH?: number;
}

export interface LiveStickerOverride extends StickerTransformPatch {
  elementId: string;
}

type InteractionMode =
  | {
      kind: 'drag';
      elementId: string;
      pointerId: number;
      startClientX: number;
      startClientY: number;
      startX: number;
      startY: number;
      width: number;
      height: number;
      rotation: number;
      aspectRatioHW: number;
      sheetWidth: number;
      sheetHeight: number;
    }
  | {
      kind: 'resize';
      elementId: string;
      pointerId: number;
      centerX: number;
      centerY: number;
      startDist: number;
      startCenterPctX: number;
      startCenterPctY: number;
      startWidth: number;
      rotation: number;
      aspectRatioHW: number;
      sheetWidth: number;
      sheetHeight: number;
    }
  | {
      kind: 'rotate';
      elementId: string;
      pointerId: number;
      centerX: number;
      centerY: number;
      startPointerAngle: number;
      startRotation: number;
      x: number;
      y: number;
      width: number;
      height: number;
    };

const CORNER_HANDLES: Array<{
  corner: 'nw' | 'ne' | 'sw' | 'se';
  posClass: string;
  cursorClass: string;
  label: string;
}> = [
  { corner: 'nw', posClass: '-top-2 -left-2', cursorClass: 'cursor-nwse-resize', label: 'Top left resize handle' },
  { corner: 'ne', posClass: '-top-2 -right-2', cursorClass: 'cursor-nesw-resize', label: 'Top right resize handle' },
  { corner: 'sw', posClass: '-bottom-2 -left-2', cursorClass: 'cursor-nesw-resize', label: 'Bottom left resize handle' },
  { corner: 'se', posClass: '-bottom-2 -right-2', cursorClass: 'cursor-nwse-resize', label: 'Bottom right resize handle' },
];

export function resolveStickerMetrics(
  el: LetterElement,
  idx: number,
  liveOverride?: LiveStickerOverride | null
) {
  const assetMeta = findDecorativeAsset(el.content.stickerId, el.content.url);
  const aspectRatioHW = assetMeta
    ? assetMeta.naturalHeight / Math.max(1, assetMeta.naturalWidth)
    : 1;
  const override = liveOverride?.elementId === el.id ? liveOverride : undefined;
  const x = override?.x ?? el.styleConfig.x ?? 38;
  const y = override?.y ?? el.styleConfig.y ?? 38;
  const width = override?.width ?? el.styleConfig.width ?? assetMeta?.defaultWidthPct ?? 20;
  const height =
    override?.height ??
    el.styleConfig.height ??
    width * aspectRatioHW * REFERENCE_SHEET_ASPECT;
  const rotation = override?.rotation ?? el.styleConfig.rotation ?? 0;
  const zIndex = el.styleConfig.zIndex ?? idx + 1;
  const isLocked = Boolean(el.styleConfig.locked);
  const flipX = Boolean(el.styleConfig.flipX);
  const flipY = Boolean(el.styleConfig.flipY);
  const layerPosition: ElementLayerPosition =
    el.styleConfig.layerPosition === 'behind-text' ? 'behind-text' : 'in-front-of-text';

  return {
    assetMeta,
    aspectRatioHW,
    x,
    y,
    width,
    height,
    rotation,
    zIndex,
    isLocked,
    flipX,
    flipY,
    layerPosition,
  };
}

/**
 * Shared pointer drag/resize/rotate session hook driving both clipped sticker artwork
 * layers (behind/in-front of text) and the unclipped selection/handle overlay.
 */
export function useStickerInteraction({
  readOnly = false,
  sheetRef,
  onCommitTransform,
}: {
  readOnly?: boolean;
  sheetRef?: React.RefObject<HTMLElement>;
  onCommitTransform?: (elementId: string, patch: StickerTransformPatch) => void;
}) {
  const [liveOverride, setLiveOverride] = React.useState<LiveStickerOverride | null>(null);
  const liveOverrideRef = React.useRef<LiveStickerOverride | null>(null);
  const interactionRef = React.useRef<InteractionMode | null>(null);
  const onCommitTransformRef = React.useRef(onCommitTransform);

  React.useEffect(() => {
    onCommitTransformRef.current = onCommitTransform;
  }, [onCommitTransform]);

  const updateLive = React.useCallback((next: LiveStickerOverride | null) => {
    liveOverrideRef.current = next;
    setLiveOverride(next);
  }, []);

  React.useEffect(() => {
    if (readOnly) {
      interactionRef.current = null;
      if (liveOverrideRef.current !== null) {
        updateLive(null);
      }
      return undefined;
    }

    const handlePointerMove = (event: PointerEvent) => {
      const mode = interactionRef.current;
      if (!mode) return;
      if (
        mode.pointerId !== undefined &&
        event.pointerId !== undefined &&
        event.pointerId !== mode.pointerId
      ) {
        return;
      }
      if (!Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)) return;

      if (mode.kind === 'drag') {
        const dxPct = ((event.clientX - mode.startClientX) / Math.max(1, mode.sheetWidth)) * 100;
        const dyPct = ((event.clientY - mode.startClientY) / Math.max(1, mode.sheetHeight)) * 100;
        const containerAspectWH = mode.sheetWidth / Math.max(1, mode.sheetHeight);
        const clamped = clampStickerBounds({
          x: mode.startX + dxPct,
          y: mode.startY + dyPct,
          width: mode.width,
          aspectRatioHW: mode.aspectRatioHW,
          containerAspectWH,
        });
        updateLive({
          elementId: mode.elementId,
          x: clamped.x,
          y: clamped.y,
          width: clamped.width,
          height: clamped.height,
          rotation: mode.rotation,
          containerAspectWH,
        });
      } else if (mode.kind === 'resize') {
        const dx = event.clientX - mode.centerX;
        const dy = event.clientY - mode.centerY;
        const distNow = Math.max(10, Math.hypot(dx, dy));
        const scaleFactor = distNow / Math.max(12, mode.startDist);
        const targetWidth = mode.startWidth * scaleFactor;
        const containerAspectWH = mode.sheetWidth / Math.max(1, mode.sheetHeight);
        const nextHeight = targetWidth * mode.aspectRatioHW * containerAspectWH;
        const rawX = mode.startCenterPctX - targetWidth / 2;
        const rawY = mode.startCenterPctY - nextHeight / 2;

        const clamped = clampStickerBounds({
          x: rawX,
          y: rawY,
          width: targetWidth,
          aspectRatioHW: mode.aspectRatioHW,
          containerAspectWH,
        });
        updateLive({
          elementId: mode.elementId,
          x: clamped.x,
          y: clamped.y,
          width: clamped.width,
          height: clamped.height,
          rotation: mode.rotation,
          containerAspectWH,
        });
      } else if (mode.kind === 'rotate') {
        const currentAngle =
          Math.atan2(event.clientY - mode.centerY, event.clientX - mode.centerX) * (180 / Math.PI);
        const nextRotation = normalizeRotationDegrees(
          mode.startRotation + (currentAngle - mode.startPointerAngle)
        );
        updateLive({
          elementId: mode.elementId,
          x: mode.x,
          y: mode.y,
          width: mode.width,
          height: mode.height,
          rotation: nextRotation,
        });
      }
    };

    const finishInteraction = (event?: PointerEvent) => {
      const mode = interactionRef.current;
      if (!mode) return;
      if (
        event &&
        mode.pointerId !== undefined &&
        event.pointerId !== undefined &&
        event.pointerId !== mode.pointerId
      ) {
        return;
      }
      interactionRef.current = null;
      const latest = liveOverrideRef.current;

      if (latest && latest.elementId === mode.elementId && onCommitTransformRef.current) {
        onCommitTransformRef.current(mode.elementId, {
          x: latest.x,
          y: latest.y,
          width: latest.width,
          height: latest.height,
          rotation: latest.rotation,
          containerAspectWH: latest.containerAspectWH,
        });
      }
      updateLive(null);
    };

    const handleWindowBlur = () => finishInteraction();

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', finishInteraction);
    window.addEventListener('pointercancel', finishInteraction);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      interactionRef.current = null;
      liveOverrideRef.current = null;
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', finishInteraction);
      window.removeEventListener('pointercancel', finishInteraction);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [readOnly, updateLive]);

  const getSheetMetrics = React.useCallback(
    (anchorEl: HTMLElement | null) => {
      const sheetEl = sheetRef?.current ?? anchorEl?.closest('#letter-sheet') ?? null;
      const rect = sheetEl?.getBoundingClientRect();
      const sheetWidth = rect && rect.width > 0 ? rect.width : 680;
      const sheetHeight =
        rect && rect.height > 0 ? rect.height : sheetWidth / REFERENCE_SHEET_ASPECT;
      return {
        sheetLeft: rect?.left ?? 0,
        sheetTop: rect?.top ?? 0,
        sheetWidth,
        sheetHeight,
      };
    },
    [sheetRef]
  );

  const startDrag = React.useCallback(
    (el: LetterElement, idx: number, event: React.PointerEvent<HTMLElement>) => {
      if (readOnly) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const m = resolveStickerMetrics(el, idx, liveOverrideRef.current);
      if (m.isLocked) return;
      event.preventDefault();
      const { sheetWidth, sheetHeight } = getSheetMetrics(event.currentTarget);
      interactionRef.current = {
        kind: 'drag',
        elementId: el.id,
        pointerId: event.pointerId ?? 0,
        startClientX: event.clientX,
        startClientY: event.clientY,
        startX: m.x,
        startY: m.y,
        width: m.width,
        height: m.height,
        rotation: m.rotation,
        aspectRatioHW: m.aspectRatioHW,
        sheetWidth,
        sheetHeight,
      };
    },
    [readOnly, getSheetMetrics]
  );

  const startResize = React.useCallback(
    (el: LetterElement, idx: number, event: React.PointerEvent<HTMLElement>) => {
      if (readOnly) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const m = resolveStickerMetrics(el, idx, liveOverrideRef.current);
      if (m.isLocked) return;
      event.stopPropagation();
      event.preventDefault();

      const box = event.currentTarget.closest('[data-selection-box]') as HTMLElement | null;
      const { sheetWidth, sheetHeight } = getSheetMetrics(box);
      const containerAspectWH = sheetWidth / Math.max(1, sheetHeight);
      const currentH = m.width * m.aspectRatioHW * containerAspectWH;
      const boxRect = box?.getBoundingClientRect();
      const centerX = boxRect ? boxRect.left + boxRect.width / 2 : event.clientX - 40;
      const centerY = boxRect ? boxRect.top + boxRect.height / 2 : event.clientY - 40;
      const startDist = Math.max(
        12,
        Math.hypot(event.clientX - centerX, event.clientY - centerY)
      );

      interactionRef.current = {
        kind: 'resize',
        elementId: el.id,
        pointerId: event.pointerId ?? 0,
        centerX,
        centerY,
        startDist,
        startCenterPctX: m.x + m.width / 2,
        startCenterPctY: m.y + currentH / 2,
        startWidth: m.width,
        rotation: m.rotation,
        aspectRatioHW: m.aspectRatioHW,
        sheetWidth,
        sheetHeight,
      };
    },
    [readOnly, getSheetMetrics]
  );

  const startRotate = React.useCallback(
    (el: LetterElement, idx: number, event: React.PointerEvent<HTMLElement>) => {
      if (readOnly) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      const m = resolveStickerMetrics(el, idx, liveOverrideRef.current);
      if (m.isLocked) return;
      event.stopPropagation();
      event.preventDefault();

      const box = event.currentTarget.closest('[data-selection-box]') as HTMLElement | null;
      const boxRect = box?.getBoundingClientRect();
      const centerX = boxRect ? boxRect.left + boxRect.width / 2 : event.clientX;
      const centerY = boxRect ? boxRect.top + boxRect.height / 2 : event.clientY + 40;
      const startPointerAngle =
        Math.atan2(event.clientY - centerY, event.clientX - centerX) * (180 / Math.PI);

      interactionRef.current = {
        kind: 'rotate',
        elementId: el.id,
        pointerId: event.pointerId ?? 0,
        centerX,
        centerY,
        startPointerAngle,
        startRotation: m.rotation,
        x: m.x,
        y: m.y,
        width: m.width,
        height: m.height,
      };
    },
    [readOnly, getSheetMetrics]
  );

  const getContainerAspectWH = React.useCallback((): number | undefined => {
    const sheetEl = sheetRef?.current ?? document.getElementById('letter-sheet');
    const rect = sheetEl?.getBoundingClientRect();
    if (rect && rect.width > 0 && rect.height > 0) {
      return rect.width / rect.height;
    }
    return undefined;
  }, [sheetRef]);

  return {
    liveOverride,
    startDrag,
    startResize,
    startRotate,
    getContainerAspectWH,
  };
}

interface StickerArtworkLayerProps {
  elements: LetterElement[];
  layerFilter: ElementLayerPosition | 'all';
  readOnly?: boolean;
  liveOverride?: LiveStickerOverride | null;
  onSelectElement?: (elementId: string | null) => void;
  onStartDrag?: (el: LetterElement, idx: number, event: React.PointerEvent<HTMLElement>) => void;
}

/**
 * Clipped decorative artwork layer rendered either behind text (z-[15]) or
 * in front of text (z-[25]), cleanly bounded by overflow-hidden at paper edges.
 */
export const StickerArtworkLayer: React.FC<StickerArtworkLayerProps> = React.memo(({
  elements,
  layerFilter,
  readOnly = false,
  liveOverride = null,
  onSelectElement,
  onStartDrag,
}) => {
  const stickers = React.useMemo(
    () =>
      elements
        .filter((el) => {
          if (el.type !== 'sticker' || !el.content.url) return false;
          if (layerFilter === 'all') return true;
          const pos: ElementLayerPosition =
            el.styleConfig.layerPosition === 'behind-text' ? 'behind-text' : 'in-front-of-text';
          return pos === layerFilter;
        })
        .slice()
        .sort((a, b) => (a.styleConfig.zIndex ?? a.orderIndex + 1) - (b.styleConfig.zIndex ?? b.orderIndex + 1)),
    [elements, layerFilter]
  );

  if (stickers.length === 0) {
    return null;
  }

  const layerZClass = layerFilter === 'behind-text' ? 'z-[15]' : 'z-[25]';

  return (
    <div
      data-testid={
        layerFilter === 'all' ? 'sticker-canvas-layer' : `sticker-layer-${layerFilter}`
      }
      className={`pointer-events-none absolute inset-0 ${layerZClass} overflow-hidden rounded-lg`}
    >
      {stickers.map((el, idx) => {
        const m = resolveStickerMetrics(el, idx, readOnly ? null : liveOverride);
        const flipTransform = `scaleX(${m.flipX ? -1 : 1}) scaleY(${m.flipY ? -1 : 1})`;

        return (
          <div
            key={el.id}
            data-sticker-id={el.id}
            data-sticker-layer={m.layerPosition}
            data-sticker-locked={m.isLocked ? 'true' : 'false'}
            data-sticker-flip-x={m.flipX ? 'true' : 'false'}
            data-sticker-flip-y={m.flipY ? 'true' : 'false'}
            style={{
              left: `${m.x}%`,
              top: `${m.y}%`,
              width: `${m.width}%`,
              aspectRatio: m.assetMeta
                ? `${m.assetMeta.naturalWidth} / ${m.assetMeta.naturalHeight}`
                : undefined,
              zIndex: m.zIndex,
            }}
            className={`absolute select-none ${
              readOnly ? 'pointer-events-none' : 'pointer-events-auto touch-none'
            }`}
            onPointerDown={(event) => {
              if (readOnly) return;
              event.stopPropagation();
              onSelectElement?.(el.id);
              onStartDrag?.(el, idx, event);
            }}
          >
            <div
              style={{
                transform: `rotate(${m.rotation}deg)`,
                transformOrigin: 'center center',
              }}
              className={`relative w-full ${
                readOnly ? '' : m.isLocked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
              }`}
            >
              <img
                src={el.content.url}
                alt={el.content.caption || 'Decorative keepsake sticker'}
                draggable={false}
                style={{
                  transform: flipTransform,
                  transformOrigin: 'center center',
                }}
                className="block w-full h-auto object-contain select-none pointer-events-none drop-shadow-[0_3px_8px_rgba(64,40,24,0.16)]"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
});

StickerArtworkLayer.displayName = 'StickerArtworkLayer';

interface StickerSelectionOverlayProps {
  elements: LetterElement[];
  selectedElementId?: string | null;
  liveOverride?: LiveStickerOverride | null;
  onStartDrag: (el: LetterElement, idx: number, event: React.PointerEvent<HTMLElement>) => void;
  onStartResize: (el: LetterElement, idx: number, event: React.PointerEvent<HTMLElement>) => void;
  onStartRotate: (el: LetterElement, idx: number, event: React.PointerEvent<HTMLElement>) => void;
  onCommitRotation?: (elementId: string, rotation: number) => void;
  onFlipElement?: (elementId: string, axis: 'x' | 'y') => void;
  onSetLayerPosition?: (elementId: string, layerPosition: ElementLayerPosition) => void;
  onReorderLayer?: (
    elementId: string,
    direction: 'forward' | 'backward' | 'front' | 'back'
  ) => void;
  onDuplicateElement?: (elementId: string) => void;
  onResetPosition?: (elementId: string) => void;
  onToggleLockElement?: (elementId: string) => void;
  onDeleteElement?: (elementId: string) => void;
}

/**
 * Unclipped editor-only overlay rendering selection outline, corner resize knobs,
 * rotation handle, and contextual toolbar above letter content & clipped bounds.
 */
export const StickerSelectionOverlay: React.FC<StickerSelectionOverlayProps> = React.memo(({
  elements,
  selectedElementId,
  liveOverride = null,
  onStartDrag,
  onStartResize,
  onStartRotate,
  onCommitRotation,
  onFlipElement,
  onSetLayerPosition,
  onReorderLayer,
  onDuplicateElement,
  onResetPosition,
  onToggleLockElement,
  onDeleteElement,
}) => {
  const [isLayerMenuOpen, setIsLayerMenuOpen] = React.useState(false);

  React.useEffect(() => {
    setIsLayerMenuOpen(false);
  }, [selectedElementId]);

  if (!selectedElementId) {
    return null;
  }

  const stickers = elements.filter((el) => el.type === 'sticker' && Boolean(el.content.url));
  const selectedIdx = stickers.findIndex((el) => el.id === selectedElementId);
  if (selectedIdx === -1) {
    return null;
  }

  const el = stickers[selectedIdx];
  const m = resolveStickerMetrics(el, selectedIdx, liveOverride);
  const isToolbarBelow = m.y < 14;
  const toolbarAlignClass =
    m.x < 16
      ? 'left-0 translate-x-0'
      : m.x + m.width > 84
        ? 'right-0 translate-x-0'
        : 'left-1/2 -translate-x-1/2';

  return (
    <div
      data-testid="sticker-selection-overlay"
      className="pointer-events-none absolute inset-0 z-[45] overflow-visible"
    >
      <div
        data-selection-box={el.id}
        data-sticker-selected="true"
        style={{
          left: `${m.x}%`,
          top: `${m.y}%`,
          width: `${m.width}%`,
          aspectRatio: `${m.assetMeta?.naturalWidth ?? 1} / ${m.assetMeta?.naturalHeight ?? 1}`,
        }}
        className="pointer-events-none absolute select-none"
      >
        {/* Contextual Floating Element Toolbar */}
        <div
          role="toolbar"
          aria-label={`${el.content.caption || 'Element'} controls`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className={`pointer-events-auto absolute ${toolbarAlignClass} z-[950] flex items-center gap-0.5 rounded-full border border-[#C9A86A] bg-[#FFFDF8]/95 px-1.5 py-1 shadow-[0_8px_22px_rgba(58,18,22,0.22)] whitespace-nowrap ${
            isToolbarBelow ? 'top-full mt-2.5' : '-top-14'
          }`}
        >
          {/* Flip Group */}
          <button
            type="button"
            aria-label="Flip horizontal"
            aria-pressed={m.flipX}
            title="Flip Horizontal"
            onClick={() => onFlipElement?.(el.id, 'x')}
            className={`inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
              m.flipX
                ? 'bg-[#7A1C24] text-[#FFF8EE]'
                : 'text-[#3E2A20] hover:bg-[#F5E9D5] hover:text-[#7A1C24]'
            }`}
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Flip vertical"
            aria-pressed={m.flipY}
            title="Flip Vertical"
            onClick={() => onFlipElement?.(el.id, 'y')}
            className={`inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
              m.flipY
                ? 'bg-[#7A1C24] text-[#FFF8EE]'
                : 'text-[#3E2A20] hover:bg-[#F5E9D5] hover:text-[#7A1C24]'
            }`}
          >
            <FlipVertical2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <span className="h-3.5 w-px bg-[#C9A86A]/45 mx-0.5" aria-hidden="true" />

          {/* Text Layer Placement + Layer Order Popover */}
          <button
            type="button"
            aria-label="Send behind text"
            aria-pressed={m.layerPosition === 'behind-text'}
            title="Send Behind Text"
            onClick={() => onSetLayerPosition?.(el.id, 'behind-text')}
            className={`inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
              m.layerPosition === 'behind-text'
                ? 'bg-[#2D5A27] text-white'
                : 'text-[#3E2A20] hover:bg-[#F5E9D5] hover:text-[#2D5A27]'
            }`}
          >
            <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Bring in front of text"
            aria-pressed={m.layerPosition === 'in-front-of-text'}
            title="Bring In Front of Text"
            onClick={() => onSetLayerPosition?.(el.id, 'in-front-of-text')}
            className={`inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
              m.layerPosition === 'in-front-of-text'
                ? 'bg-[#7A1C24] text-[#FFF8EE]'
                : 'text-[#3E2A20] hover:bg-[#F5E9D5] hover:text-[#7A1C24]'
            }`}
          >
            <ArrowUpFromLine className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <div className="relative">
            <button
              type="button"
              aria-label="Layer stacking order"
              aria-expanded={isLayerMenuOpen}
              title="Layer Stacking Order"
              onClick={() => setIsLayerMenuOpen((prev) => !prev)}
              className={`inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
                isLayerMenuOpen
                  ? 'bg-[#F5E9D5] text-[#7A1C24]'
                  : 'text-[#3E2A20] hover:bg-[#F5E9D5] hover:text-[#7A1C24]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {isLayerMenuOpen && (
              <div
                role="menu"
                aria-label="Element layer order menu"
                className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 z-[970] w-40 rounded-xl border border-[#C9A86A]/85 bg-[#FFFDF8] p-1 shadow-xl flex flex-col gap-0.5"
              >
                <button
                  type="button"
                  role="menuitem"
                  aria-label="Bring to front"
                  onClick={() => {
                    onReorderLayer?.(el.id, 'front');
                    setIsLayerMenuOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 font-label text-[11px] font-semibold text-[#3E2A20] hover:bg-[#F5E9D5] hover:text-[#7A1C24] text-left"
                >
                  <ChevronsUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Bring to Front</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  aria-label="Bring forward"
                  onClick={() => {
                    onReorderLayer?.(el.id, 'forward');
                    setIsLayerMenuOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 font-label text-[11px] font-semibold text-[#3E2A20] hover:bg-[#F5E9D5] hover:text-[#7A1C24] text-left"
                >
                  <ArrowUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Bring Forward</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  aria-label="Send backward"
                  onClick={() => {
                    onReorderLayer?.(el.id, 'backward');
                    setIsLayerMenuOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 font-label text-[11px] font-semibold text-[#3E2A20] hover:bg-[#F5E9D5] hover:text-[#7A1C24] text-left"
                >
                  <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Send Backward</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  aria-label="Send to back"
                  onClick={() => {
                    onReorderLayer?.(el.id, 'back');
                    setIsLayerMenuOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 font-label text-[11px] font-semibold text-[#3E2A20] hover:bg-[#F5E9D5] hover:text-[#7A1C24] text-left"
                >
                  <ChevronsDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Send to Back</span>
                </button>
              </div>
            )}
          </div>

          <span className="h-3.5 w-px bg-[#C9A86A]/45 mx-0.5" aria-hidden="true" />

          {/* Transform & Actions Group */}
          <button
            type="button"
            disabled={m.isLocked}
            aria-label="Rotate element 15 degrees"
            title="Rotate +15°"
            onClick={() => onCommitRotation?.(el.id, normalizeRotationDegrees(m.rotation + 15))}
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#3E2A20] hover:bg-[#F5E9D5] hover:text-[#7A1C24] disabled:opacity-40 disabled:pointer-events-none"
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Duplicate element"
            title="Duplicate"
            onClick={() => onDuplicateElement?.(el.id)}
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#3E2A20] hover:bg-[#F5E9D5] hover:text-[#7A1C24]"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={m.isLocked}
            aria-label="Reset position"
            title="Reset Position to Center"
            onClick={() => onResetPosition?.(el.id)}
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#3E2A20] hover:bg-[#F5E9D5] hover:text-[#7A1C24] disabled:opacity-40 disabled:pointer-events-none"
          >
            <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={m.isLocked ? 'Unlock element' : 'Lock element'}
            title={m.isLocked ? 'Unlock position' : 'Lock position'}
            onClick={() => onToggleLockElement?.(el.id)}
            className={`inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
              m.isLocked
                ? 'bg-[#2D5A27] text-white'
                : 'text-[#3E2A20] hover:bg-[#F5E9D5] hover:text-[#2D5A27]'
            }`}
          >
            {m.isLocked ? (
              <Lock className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Unlock className="h-3 w-3" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            aria-label="Delete element"
            title="Delete element"
            onClick={() => onDeleteElement?.(el.id)}
            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#7A1C24] hover:bg-[#FFD9E5]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Unclipped Rotated Selection Box & Handles */}
        <div
          data-selection-drag-frame={el.id}
          style={{
            transform: `rotate(${m.rotation}deg)`,
            transformOrigin: 'center center',
          }}
          onPointerDown={(event) => {
            event.stopPropagation();
            onStartDrag(el, selectedIdx, event);
          }}
          className={`pointer-events-auto relative h-full w-full rounded-md ${
            m.isLocked
              ? 'ring-2 ring-dashed ring-[#2D5A27] cursor-default'
              : 'ring-2 ring-[#7A1C24]/85 cursor-grab active:cursor-grabbing'
          }`}
        >
          {!m.isLocked && (
            <>
              <div
                className={`absolute left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none ${
                  isToolbarBelow ? '-top-8' : '-top-7'
                }`}
              >
                <button
                  type="button"
                  data-rotate-handle="true"
                  aria-label="Rotate decorative element handle"
                  title="Drag to rotate"
                  onPointerDown={(event) => onStartRotate(el, selectedIdx, event)}
                  className="pointer-events-auto inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#7A1C24] bg-[#FFFDF8] text-[#7A1C24] shadow-sm hover:bg-[#F5E9D5] cursor-grab active:cursor-grabbing"
                >
                  <RotateCw className="h-2.5 w-2.5" aria-hidden="true" />
                </button>
                <span className="h-2 w-[1.5px] bg-[#7A1C24]/75" aria-hidden="true" />
              </div>

              {CORNER_HANDLES.map(({ corner, posClass, cursorClass, label }) => (
                <button
                  key={corner}
                  type="button"
                  data-resize-handle={corner}
                  aria-label={label}
                  onPointerDown={(event) => onStartResize(el, selectedIdx, event)}
                  className={`pointer-events-auto absolute ${posClass} ${cursorClass} z-30 h-3.5 w-3.5 rounded-full border-2 border-[#7A1C24] bg-[#FFFDF8] shadow-sm hover:scale-110 transition-transform`}
                />
              ))}
            </>
          )}

          {m.isLocked && (
            <span className="pointer-events-none absolute -top-2.5 -right-2.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#2D5A27] text-white shadow-sm">
              <Lock className="h-2.5 w-2.5" aria-hidden="true" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
});

StickerSelectionOverlay.displayName = 'StickerSelectionOverlay';
