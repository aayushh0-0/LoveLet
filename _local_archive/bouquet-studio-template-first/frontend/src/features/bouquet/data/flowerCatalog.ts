export type BouquetFlowerType =
  | 'rose'
  | 'tulip'
  | 'lily'
  | 'lavender'
  | 'peony'
  | 'babys-breath'
  | 'cherry-blossom';

export interface BouquetFlowerCatalogItem {
  type: BouquetFlowerType;
  name: string;
  defaultColor: string;
  palette: string[];
}

export const BOUQUET_FLOWER_CATALOG: BouquetFlowerCatalogItem[] = [
  {
    type: 'rose',
    name: 'Rose',
    defaultColor: '#C4454A',
    palette: ['#C4454A', '#F4C2C2', '#F8E8D0', '#741B20', '#E7C98A'],
  },
  {
    type: 'tulip',
    name: 'Tulip',
    defaultColor: '#D4536A',
    palette: ['#D4536A', '#F4C2C2', '#F2D16B', '#F8E8D0', '#8B3A4A'],
  },
  {
    type: 'lily',
    name: 'Lily',
    defaultColor: '#F7F1E4',
    palette: ['#F7F1E4', '#F4C2C2', '#F6E7B2', '#E8F4F2', '#D9A3AA'],
  },
  {
    type: 'lavender',
    name: 'Lavender',
    defaultColor: '#8B7BB8',
    palette: ['#8B7BB8', '#B7A6D9', '#6E5A9A', '#D9D0EE', '#F4C2C2'],
  },
  {
    type: 'peony',
    name: 'Peony',
    defaultColor: '#E39AAB',
    palette: ['#E39AAB', '#F7D6E0', '#F4C2C2', '#C45C74', '#F8E8D0'],
  },
  {
    type: 'babys-breath',
    name: "Baby's breath",
    defaultColor: '#F4EFE2',
    palette: ['#F7F4EC', '#F8E8D0', '#E7C98A', '#F4C2C2', '#E8F4F2'],
  },
  {
    type: 'cherry-blossom',
    name: 'Cherry blossom',
    defaultColor: '#F3C1CB',
    palette: ['#F3C1CB', '#F4C2C2', '#F8E8D0', '#E39AAB', '#FFF6F8'],
  },
];

export function getFlowerCatalogItem(type: BouquetFlowerType): BouquetFlowerCatalogItem {
  return BOUQUET_FLOWER_CATALOG.find((item) => item.type === type) ?? BOUQUET_FLOWER_CATALOG[0];
}
