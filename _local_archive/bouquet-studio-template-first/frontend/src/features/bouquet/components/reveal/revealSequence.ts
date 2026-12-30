export const BOUQUET_REVEAL_PHASES = [
  'atmosphere',
  'flowers',
  'wrapping',
  'ribbon',
  'bow',
  'particles',
  'settle',
  'message',
  'invite',
  'card',
  'complete',
] as const;

export type BouquetRevealPhase = (typeof BOUQUET_REVEAL_PHASES)[number];

export const BOUQUET_REVEAL_TIMINGS: Record<Exclude<BouquetRevealPhase, 'complete' | 'invite' | 'card'>, number> = {
  atmosphere: 1000,
  flowers: 2800,
  wrapping: 1600,
  ribbon: 1400,
  bow: 0,
  particles: 0,
  settle: 1400,
  message: 0,
};

export const REVEAL_BEATS = {
  stage: 0,
  flowers: 1,
  wrap: 3.8,
  ribbon: 5.4,
  offer: 6.8,
  invite: 8.2,
} as const;

export const REVEAL_OFFER_END = 8.2;
export const CARD_SEQUENCE_SECONDS = 2.7;

export function revealPhaseReached(current: BouquetRevealPhase, target: BouquetRevealPhase): boolean {
  return BOUQUET_REVEAL_PHASES.indexOf(current) >= BOUQUET_REVEAL_PHASES.indexOf(target);
}

export function beatFromTime(time: number): BouquetRevealPhase {
  if (time < REVEAL_BEATS.flowers) return 'atmosphere';
  if (time < REVEAL_BEATS.wrap) return 'flowers';
  if (time < REVEAL_BEATS.ribbon) return 'wrapping';
  if (time < REVEAL_BEATS.offer) return 'ribbon';
  if (time < REVEAL_BEATS.invite) return 'settle';
  return 'invite';
}
