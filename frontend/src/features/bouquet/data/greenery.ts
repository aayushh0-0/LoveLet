export const GREENERY_IDS = ['broad-leaves', 'round-leaf', 'feathery'] as const;

export type GreeneryId = (typeof GREENERY_IDS)[number];

export interface GreeneryInfo {
  id: GreeneryId;
  name: string;
}

export const GREENERY_SETS: readonly GreeneryInfo[] = [
  { id: 'broad-leaves', name: 'Broad leaves with fine grasses' },
  { id: 'round-leaf', name: 'Round-leaf branches with berry buds' },
  { id: 'feathery', name: 'Soft feathery sprigs' },
];

export const GREENERY_BY_ID: Record<GreeneryId, GreeneryInfo> = GREENERY_SETS.reduce(
  (map, set) => {
    map[set.id] = set;
    return map;
  },
  {} as Record<GreeneryId, GreeneryInfo>
);

export function isGreeneryId(value: string): value is GreeneryId {
  return (GREENERY_IDS as readonly string[]).includes(value);
}

export function nextGreeneryId(current: GreeneryId): GreeneryId {
  const index = GREENERY_IDS.indexOf(current);
  return GREENERY_IDS[(index + 1) % GREENERY_IDS.length];
}
