import { GREENERY_BY_ID } from '../data/greenery';
import { arrangeBouquet, describeBouquet } from '../engine/arrangeBouquet';
import type { BloomId } from '../data/blooms';
import type { GreeneryId } from '../data/greenery';
import Bloom from './Bloom';
import GreeneryLayer from './GreeneryLayer';

interface BouquetPreviewProps {
  flowers: BloomId[];
  seed: number;
  greenery: GreeneryId;
  layoutVersion: number;
}

export default function BouquetPreview({
  flowers,
  seed,
  greenery,
  layoutVersion,
}: BouquetPreviewProps) {
  const layout = arrangeBouquet(flowers, seed, greenery, layoutVersion);
  const description = describeBouquet(flowers, GREENERY_BY_ID[greenery].name);

  return (
    <figure className="maker-preview">
      <div className="maker-stage" role="img" aria-label={description}>
        <GreeneryLayer greenery={greenery} />
        <svg className="maker-stems" viewBox="0 0 400 460" aria-hidden="true">
          {layout.blooms.map((bloom) => (
            <path
              key={`stem-${bloom.key}`}
              d={`M${bloom.x} ${bloom.y + 28} Q ${(bloom.x + layout.bindX) / 2} ${(bloom.y + layout.bindY) / 2 + 8} ${layout.bindX} ${layout.bindY}`}
              fill="none"
              stroke="#4f9a62"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          ))}
        </svg>
        {layout.blooms
          .slice()
          .sort((a, b) => a.z - b.z)
          .map((bloom) => (
            <div
              key={bloom.key}
              className="maker-placed-bloom"
              style={{
                left: `${(bloom.x / 400) * 100}%`,
                top: `${(bloom.y / 460) * 100}%`,
                zIndex: bloom.z,
                transform: `translate(-50%, -42%) rotate(${bloom.rotation}deg) scale(${bloom.scale})`,
              }}
            >
              <Bloom flowerId={bloom.flowerId} headOnly />
            </div>
          ))}
      </div>
      <figcaption className="sr-only">{description}</figcaption>
    </figure>
  );
}
