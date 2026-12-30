import * as React from 'react';
import { useBouquetStore } from '../store/bouquetStore';

export function useBouquetHydration() {
  const hydrateDraftFromStorage = useBouquetStore((state) => state.hydrateDraftFromStorage);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    hydrateDraftFromStorage();
    setReady(true);
  }, [hydrateDraftFromStorage]);

  return ready;
}
