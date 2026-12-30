import * as React from 'react';
import { useBouquetStore } from '../store/bouquetStore';

export function useCompositionSize(
  ref: React.RefObject<HTMLElement | null>,
  surface: 'studio' | 'reveal'
): void {
  const setCompositionSize = useBouquetStore((state) => state.setCompositionSize);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const update = () => {
      const rect = node.getBoundingClientRect();
      setCompositionSize(rect.width, rect.height, surface);
    };

    update();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update);
      return () => window.removeEventListener('resize', update);
    }

    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, setCompositionSize, surface]);
}
