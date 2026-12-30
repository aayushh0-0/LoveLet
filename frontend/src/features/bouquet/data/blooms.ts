export const BLOOM_IDS = [
  'orchid',
  'tulip',
  'carnation',
  'anemone',
  'peony',
  'gerbera',
  'ranunculus',
  'sunflower',
  'lily',
  'daisy',
  'camellia',
  'rose',
] as const;

export type BloomId = (typeof BLOOM_IDS)[number];

export type BloomSize = 'large' | 'medium' | 'small';

export interface BloomInfo {
  id: BloomId;
  name: string;
  meaning: string;
  birthMonth?: string;
  size: BloomSize;
}

/** Editable bloom catalogue. Birth month is shown only when present. */
export const BLOOMS: readonly BloomInfo[] = [
  { id: 'orchid', name: 'Orchid', meaning: 'rare beauty', size: 'medium' },
  { id: 'tulip', name: 'Tulip', meaning: 'perfect love', size: 'medium' },
  { id: 'carnation', name: 'Carnation', meaning: 'devotion', birthMonth: 'January', size: 'medium' },
  { id: 'anemone', name: 'Anemone', meaning: 'anticipation', size: 'small' },
  { id: 'peony', name: 'Peony', meaning: 'good fortune', size: 'large' },
  { id: 'gerbera', name: 'Gerbera', meaning: 'cheerfulness', size: 'medium' },
  { id: 'ranunculus', name: 'Ranunculus', meaning: 'charm', size: 'medium' },
  { id: 'sunflower', name: 'Sunflower', meaning: 'warmth', size: 'large' },
  { id: 'lily', name: 'Lily', meaning: 'purity', size: 'medium' },
  { id: 'daisy', name: 'Daisy', meaning: 'innocence', birthMonth: 'April', size: 'small' },
  { id: 'camellia', name: 'Camellia', meaning: 'admiration', size: 'large' },
  { id: 'rose', name: 'Rose', meaning: 'love', birthMonth: 'June', size: 'large' },
];

export const BLOOM_BY_ID: Record<BloomId, BloomInfo> = BLOOMS.reduce(
  (map, bloom) => {
    map[bloom.id] = bloom;
    return map;
  },
  {} as Record<BloomId, BloomInfo>
);

export function isBloomId(value: string): value is BloomId {
  return (BLOOM_IDS as readonly string[]).includes(value);
}

export const MIN_BLOOMS = 6;
export const MAX_BLOOMS = 10;
