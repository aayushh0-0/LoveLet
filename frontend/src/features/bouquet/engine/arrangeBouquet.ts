import { BLOOM_BY_ID, type BloomId, type BloomSize } from '../data/blooms';
import type { GreeneryId } from '../data/greenery';
import { createSeededRandom, seededRange } from './seeded';

export const LAYOUT_VERSION = 1;

export const BOUQUET_FRAME = {
  width: 400,
  height: 460,
  bindX: 200,
  bindY: 352,
} as const;

export interface Slot {
  x: number;
  y: number;
  scale: number;
  z: number;
  role: 'center' | 'front' | 'edge';
}

export interface PlacedBloom {
  key: string;
  flowerId: BloomId;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  z: number;
}

export interface BouquetLayout {
  layoutVersion: number;
  seed: number;
  greenery: GreeneryId;
  bindX: number;
  bindY: number;
  blooms: PlacedBloom[];
}

const SIZE_RANK: Record<BloomSize, number> = {
  large: 3,
  medium: 2,
  small: 1,
};

/** Curated head positions for counts 6–10. Coordinates are flower-head centres. */
export const SLOT_LAYOUTS: Record<6 | 7 | 8 | 9 | 10, Slot[]> = {
  6: [
    { x: 200, y: 156, scale: 1.02, z: 8, role: 'center' },
    { x: 142, y: 196, scale: 0.98, z: 7, role: 'front' },
    { x: 258, y: 196, scale: 0.98, z: 7, role: 'front' },
    { x: 200, y: 232, scale: 1.08, z: 10, role: 'front' },
    { x: 112, y: 158, scale: 0.84, z: 4, role: 'edge' },
    { x: 288, y: 158, scale: 0.84, z: 4, role: 'edge' },
  ],
  7: [
    { x: 200, y: 156, scale: 1.06, z: 8, role: 'center' },
    { x: 146, y: 188, scale: 1.02, z: 7, role: 'front' },
    { x: 254, y: 188, scale: 1.02, z: 7, role: 'front' },
    { x: 200, y: 224, scale: 1.12, z: 10, role: 'front' },
    { x: 112, y: 158, scale: 0.84, z: 4, role: 'edge' },
    { x: 288, y: 158, scale: 0.84, z: 4, role: 'edge' },
    { x: 200, y: 128, scale: 0.9, z: 5, role: 'edge' },
  ],
  8: [
    { x: 176, y: 158, scale: 1.04, z: 8, role: 'center' },
    { x: 224, y: 158, scale: 1.04, z: 8, role: 'center' },
    { x: 142, y: 198, scale: 1.02, z: 7, role: 'front' },
    { x: 258, y: 198, scale: 1.02, z: 7, role: 'front' },
    { x: 200, y: 226, scale: 1.14, z: 10, role: 'front' },
    { x: 108, y: 156, scale: 0.82, z: 4, role: 'edge' },
    { x: 292, y: 156, scale: 0.82, z: 4, role: 'edge' },
    { x: 200, y: 122, scale: 0.88, z: 5, role: 'edge' },
  ],
  9: [
    { x: 176, y: 154, scale: 1.04, z: 8, role: 'center' },
    { x: 224, y: 154, scale: 1.04, z: 8, role: 'center' },
    { x: 140, y: 196, scale: 1.02, z: 7, role: 'front' },
    { x: 260, y: 196, scale: 1.02, z: 7, role: 'front' },
    { x: 200, y: 228, scale: 1.14, z: 10, role: 'front' },
    { x: 104, y: 154, scale: 0.8, z: 4, role: 'edge' },
    { x: 296, y: 154, scale: 0.8, z: 4, role: 'edge' },
    { x: 164, y: 118, scale: 0.86, z: 5, role: 'edge' },
    { x: 236, y: 118, scale: 0.86, z: 5, role: 'edge' },
  ],
  10: [
    { x: 176, y: 152, scale: 1.04, z: 8, role: 'center' },
    { x: 224, y: 152, scale: 1.04, z: 8, role: 'center' },
    { x: 138, y: 194, scale: 1.02, z: 7, role: 'front' },
    { x: 262, y: 194, scale: 1.02, z: 7, role: 'front' },
    { x: 200, y: 228, scale: 1.14, z: 10, role: 'front' },
    { x: 102, y: 152, scale: 0.8, z: 4, role: 'edge' },
    { x: 298, y: 152, scale: 0.8, z: 4, role: 'edge' },
    { x: 154, y: 116, scale: 0.84, z: 5, role: 'edge' },
    { x: 246, y: 116, scale: 0.84, z: 5, role: 'edge' },
    { x: 200, y: 188, scale: 0.96, z: 9, role: 'center' },
  ],
};

function clampHead(x: number, y: number, scale: number): { x: number; y: number } {
  const radius = 28 * scale;
  const minVisible = radius * 0.6;
  const minX = minVisible;
  const maxX = BOUQUET_FRAME.width - minVisible;
  const minY = minVisible;
  const maxY = 300;
  return {
    x: Math.min(maxX, Math.max(minX, x)),
    y: Math.min(maxY, Math.max(minY, y)),
  };
}

function assignFlowersToSlots(flowers: BloomId[], slots: Slot[]): BloomId[] {
  const remaining = flowers.map((id, index) => ({ id, index }));
  remaining.sort((a, b) => SIZE_RANK[BLOOM_BY_ID[b.id].size] - SIZE_RANK[BLOOM_BY_ID[a.id].size] || a.index - b.index);

  const slotOrder = slots
    .map((slot, index) => ({ slot, index }))
    .sort((a, b) => {
      const roleRank = { front: 3, center: 2, edge: 1 };
      return roleRank[b.slot.role] - roleRank[a.slot.role] || b.slot.z - a.slot.z;
    });

  const assigned: BloomId[] = Array.from({ length: slots.length });
  slotOrder.forEach((entry, orderIndex) => {
    assigned[entry.index] = remaining[orderIndex].id;
  });

  for (let i = 0; i < assigned.length; i += 1) {
    for (let j = i + 1; j < assigned.length; j += 1) {
      const dx = slots[i].x - slots[j].x;
      const dy = slots[i].y - slots[j].y;
      const adjacent = Math.hypot(dx, dy) < 58;
      if (!adjacent || assigned[i] !== assigned[j]) continue;
      const swapIndex = assigned.findIndex(
        (id, index) => index !== i && index !== j && id !== assigned[i]
      );
      if (swapIndex >= 0) {
        const current = assigned[j];
        assigned[j] = assigned[swapIndex];
        assigned[swapIndex] = current;
      }
    }
  }

  return assigned;
}

export function arrangeBouquet(
  flowers: readonly BloomId[],
  seed: number,
  greenery: GreeneryId,
  layoutVersion = LAYOUT_VERSION
): BouquetLayout {
  const count = flowers.length;
  if (count < 6 || count > 10) {
    return {
      layoutVersion,
      seed,
      greenery,
      bindX: BOUQUET_FRAME.bindX,
      bindY: BOUQUET_FRAME.bindY,
      blooms: [],
    };
  }

  const slots = SLOT_LAYOUTS[count as 6 | 7 | 8 | 9 | 10];
  const random = createSeededRandom(seed + layoutVersion * 997);
  const assigned = assignFlowersToSlots([...flowers], slots);

  const blooms = slots.map((slot, index) => {
    const jitterX = seededRange(random, -5, 5);
    const jitterY = seededRange(random, -4, 4);
    const tilt = seededRange(random, -8, 8);
    const scaleJitter = seededRange(random, -0.03, 0.03);
    const placed = clampHead(slot.x + jitterX, slot.y + jitterY, slot.scale + scaleJitter);
    const rotation = ((placed.x - BOUQUET_FRAME.bindX) / 18) + tilt * 0.25;
    return {
      key: `${assigned[index]}-${index}`,
      flowerId: assigned[index],
      x: placed.x,
      y: placed.y,
      scale: Math.max(0.74, slot.scale + scaleJitter),
      rotation,
      z: slot.z,
    };
  });

  return {
    layoutVersion,
    seed,
    greenery,
    bindX: BOUQUET_FRAME.bindX,
    bindY: BOUQUET_FRAME.bindY,
    blooms,
  };
}

export function describeBouquet(flowers: readonly BloomId[], greeneryName: string): string {
  if (flowers.length === 0) return 'An empty bouquet.';
  const counts = new Map<BloomId, number>();
  for (const id of flowers) counts.set(id, (counts.get(id) ?? 0) + 1);
  const parts = [...counts.entries()].map(([id, count]) => {
    const name = BLOOM_BY_ID[id].name.toLowerCase();
    return count === 1 ? `1 ${name}` : `${count} ${name}s`;
  });
  const list =
    parts.length === 1
      ? parts[0]
      : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
  return `A bouquet of ${list}, with ${greeneryName.toLowerCase()}.`;
}
