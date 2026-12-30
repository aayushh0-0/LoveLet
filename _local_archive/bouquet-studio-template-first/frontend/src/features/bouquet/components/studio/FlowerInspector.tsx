import { motion } from 'framer-motion';
import * as React from 'react';
import { getFlowerCatalogItem } from '../../data/flowerCatalog';
import type { BouquetFlowerElement } from '../../store/bouquetStore';

interface FlowerInspectorProps {
  flower: BouquetFlowerElement | null;
  reducedMotion: boolean;
  onColor: (color: string) => void;
  onScale: (scale: number) => void;
  onRotation: (rotation: number) => void;
  onFlip: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onBringForward: () => void;
  onSendBackward: () => void;
}

const FlowerInspector: React.FC<FlowerInspectorProps> = ({
  flower,
  reducedMotion,
  onColor,
  onScale,
  onRotation,
  onFlip,
  onDuplicate,
  onDelete,
  onBringForward,
  onSendBackward,
}) => {
  const catalog = flower ? getFlowerCatalogItem(flower.type) : null;

  return (
    <aside className="bouquet-panel bouquet-inspector p-4" aria-label="Flower inspector">
      <h2 className="font-serif-editorial text-[22px] font-semibold text-[#741B20]">Arrange</h2>
      {flower && catalog ? (
        <motion.div
          key={flower.id}
          data-testid="flower-inspector"
          initial={reducedMotion ? false : { opacity: 0.72, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.18 }}
          className="mt-3 space-y-4"
        >
          <p className="font-cormorant text-[16px] font-semibold text-[#5A4033]">{catalog.name}</p>

          <div>
            <p className="font-label text-[12px] font-semibold uppercase tracking-[0.16em] text-[#7A1C24]">Colour</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {catalog.palette.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`Use colour ${color}`}
                  aria-pressed={flower.color.toUpperCase() === color.toUpperCase()}
                  className="bouquet-swatch focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20]"
                  style={{ backgroundColor: color }}
                  onClick={() => onColor(color)}
                />
              ))}
            </div>
          </div>

          <label className="block">
            <span className="font-label text-[12px] font-semibold uppercase tracking-[0.16em] text-[#7A1C24]">
              Flower size
            </span>
            <input
              className="mt-2 w-full accent-[#741B20]"
              type="range"
              min="0.55"
              max="1.8"
              step="0.05"
              value={flower.scale}
              aria-label="Flower size"
              onChange={(event) => onScale(Number(event.target.value))}
            />
          </label>

          <label className="block">
            <span className="font-label text-[12px] font-semibold uppercase tracking-[0.16em] text-[#7A1C24]">
              Flower rotation
            </span>
            <input
              className="mt-2 w-full accent-[#741B20]"
              type="range"
              min="-180"
              max="180"
              step="1"
              value={flower.rotation}
              aria-label="Flower rotation"
              onChange={(event) => onRotation(Number(event.target.value))}
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className="rounded-[8px] border border-[#C5A16A]/80 bg-[#FFF4E2] px-3 py-2 font-cormorant text-[15px] font-semibold text-[#741B20]"
              onClick={onFlip}
            >
              Flip flower
            </button>
            <button
              type="button"
              className="rounded-[8px] border border-[#C5A16A]/80 bg-[#FFF4E2] px-3 py-2 font-cormorant text-[15px] font-semibold text-[#741B20]"
              onClick={onDuplicate}
            >
              Duplicate
            </button>
            <button
              type="button"
              className="rounded-[8px] border border-[#C5A16A]/80 bg-[#FFF4E2] px-3 py-2 font-cormorant text-[15px] font-semibold text-[#741B20]"
              onClick={onBringForward}
            >
              Bring forward
            </button>
            <button
              type="button"
              className="rounded-[8px] border border-[#C5A16A]/80 bg-[#FFF4E2] px-3 py-2 font-cormorant text-[15px] font-semibold text-[#741B20]"
              onClick={onSendBackward}
            >
              Send backward
            </button>
          </div>

          <button
            type="button"
            className="w-full rounded-[8px] border border-[#741B20] bg-[#741B20] px-3 py-2 font-cormorant text-[16px] font-semibold text-[#FFF4E2]"
            onClick={onDelete}
          >
            Delete flower
          </button>
        </motion.div>
      ) : (
        <p className="mt-3 font-headline text-[15px] leading-relaxed text-[#5A4033]">
          Select a flower on the canvas to change its colour, size, and placement.
        </p>
      )}
    </aside>
  );
};

export default FlowerInspector;
