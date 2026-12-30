import { useId } from 'react';
import { GREENERY_ART } from '../art/registry';
import type { GreeneryId } from '../data/greenery';

interface GreeneryLayerProps {
  greenery: GreeneryId;
}

export default function GreeneryLayer({ greenery }: GreeneryLayerProps) {
  const uid = useId().replace(/:/g, '');
  const Art = GREENERY_ART[greenery];
  return (
    <div className="maker-greenery" data-greenery={greenery} aria-hidden="true">
      <Art uid={`greenery-${greenery}-${uid}`} />
    </div>
  );
}
