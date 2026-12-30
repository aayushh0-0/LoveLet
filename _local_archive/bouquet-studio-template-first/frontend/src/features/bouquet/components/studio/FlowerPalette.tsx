import * as React from 'react';
import { BOUQUET_FLOWER_CATALOG, type BouquetFlowerType } from '../../data/flowerCatalog';
import BouquetFlowerArt from './BouquetFlowerArt';

interface FlowerPaletteProps {
  onAddFlower: (type: BouquetFlowerType) => void;
}

const FlowerPalette: React.FC<FlowerPaletteProps> = ({ onAddFlower }) => (
  <section className="bouquet-panel bouquet-palette p-4" aria-label="Flower palette">
    <h2 className="font-serif-editorial text-[22px] font-semibold text-[#741B20]">Flowers</h2>
    <p className="mt-1 font-headline text-[14px] leading-relaxed text-[#5A4033]">
      Choose a bloom, then arrange it on the canvas.
    </p>
    <div className="mt-4 grid grid-cols-2 gap-2.5">
      {BOUQUET_FLOWER_CATALOG.map((item) => (
        <button
          key={item.type}
          type="button"
          className="bouquet-palette-item flex flex-col items-center rounded-[12px] border border-[#C5A16A]/70 bg-[#FFF8EC] px-2 py-3 text-center shadow-[0_6px_14px_rgba(73,49,38,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#741B20] focus-visible:ring-offset-2"
          onClick={() => onAddFlower(item.type)}
          aria-label={`Add ${item.name}`}
        >
          <BouquetFlowerArt type={item.type} color={item.defaultColor} size={72} />
          <span className="mt-1 font-cormorant text-[15px] font-semibold text-[#741B20]">{item.name}</span>
        </button>
      ))}
    </div>
  </section>
);

export default FlowerPalette;
