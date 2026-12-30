import * as React from 'react';
import MagicalGarden from '../components/garden/MagicalGarden';
import { useBouquetStore } from '../store/bouquetStore';

const BouquetGardenPage: React.FC = () => {
  const hydrateDraftFromStorage = useBouquetStore((state) => state.hydrateDraftFromStorage);

  React.useEffect(() => {
    hydrateDraftFromStorage();
  }, [hydrateDraftFromStorage]);

  return <MagicalGarden />;
};

export default BouquetGardenPage;
