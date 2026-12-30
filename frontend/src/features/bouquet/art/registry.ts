import type { ComponentType } from 'react';
import type { BloomId } from '../data/blooms';
import type { GreeneryId } from '../data/greenery';
import AnemoneBloom from './blooms/AnemoneBloom';
import CamelliaBloom from './blooms/CamelliaBloom';
import CarnationBloom from './blooms/CarnationBloom';
import DaisyBloom from './blooms/DaisyBloom';
import GerberaBloom from './blooms/GerberaBloom';
import LilyBloom from './blooms/LilyBloom';
import OrchidBloom from './blooms/OrchidBloom';
import PeonyBloom from './blooms/PeonyBloom';
import RanunculusBloom from './blooms/RanunculusBloom';
import RoseBloom from './blooms/RoseBloom';
import SunflowerBloom from './blooms/SunflowerBloom';
import TulipBloom from './blooms/TulipBloom';
import BroadLeavesGreenery from './greenery/BroadLeavesGreenery';
import FeatherySprigsGreenery from './greenery/FeatherySprigsGreenery';
import RoundLeafGreenery from './greenery/RoundLeafGreenery';
import type { BloomArtProps } from './types';

export const BLOOM_ART: Record<BloomId, ComponentType<BloomArtProps>> = {
  orchid: OrchidBloom,
  tulip: TulipBloom,
  carnation: CarnationBloom,
  anemone: AnemoneBloom,
  peony: PeonyBloom,
  gerbera: GerberaBloom,
  ranunculus: RanunculusBloom,
  sunflower: SunflowerBloom,
  lily: LilyBloom,
  daisy: DaisyBloom,
  camellia: CamelliaBloom,
  rose: RoseBloom,
};

export const GREENERY_ART: Record<GreeneryId, ComponentType<BloomArtProps>> = {
  'broad-leaves': BroadLeavesGreenery,
  'round-leaf': RoundLeafGreenery,
  feathery: FeatherySprigsGreenery,
};
