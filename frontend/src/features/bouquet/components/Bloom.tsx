import { useId } from 'react';
import { BLOOM_ART } from '../art/registry';
import type { BloomId } from '../data/blooms';

interface BloomProps {
  flowerId: BloomId;
  title?: string;
  headOnly?: boolean;
}

export default function Bloom({ flowerId, title, headOnly = false }: BloomProps) {
  const uid = useId().replace(/:/g, '');
  const Art = BLOOM_ART[flowerId];
  return (
    <span className={`maker-bloom${headOnly ? ' is-head' : ''}`} data-flower={flowerId} title={title}>
      <Art uid={`bloom-${flowerId}-${uid}`} />
    </span>
  );
}
