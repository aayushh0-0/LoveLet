import { supabase } from '../../../lib/supabase';
import { isBloomId, type BloomId } from '../data/blooms';
import { isGreeneryId, type GreeneryId } from '../data/greenery';
import type { MakerDraft } from '../store/makerStore';

export interface SharedBouquet {
  id: string;
  flowers: BloomId[];
  greenery: GreeneryId;
  seed: number;
  layoutVersion: number;
  recipient: string;
  message: string;
  sender: string;
  createdAt: string;
}

export class BouquetApiError extends Error {
  readonly kind: 'unavailable' | 'not-found' | 'invalid' | 'network';

  constructor(kind: BouquetApiError['kind'], message: string) {
    super(message);
    this.kind = kind;
  }
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isBouquetId(value: string): boolean {
  return UUID_PATTERN.test(value);
}

function parseSharedBouquet(row: Record<string, unknown>): SharedBouquet | null {
  if (typeof row.id !== 'string' || !isBouquetId(row.id)) return null;
  if (!Array.isArray(row.flowers)) return null;
  const flowers = row.flowers.filter((item): item is BloomId => typeof item === 'string' && isBloomId(item));
  if (flowers.length !== row.flowers.length) return null;
  if (typeof row.greenery !== 'string' || !isGreeneryId(row.greenery)) return null;
  if (typeof row.seed !== 'number' || typeof row.layout_version !== 'number') return null;
  return {
    id: row.id,
    flowers,
    greenery: row.greenery,
    seed: row.seed,
    layoutVersion: row.layout_version,
    recipient: typeof row.recipient === 'string' ? row.recipient : '',
    message: typeof row.message === 'string' ? row.message : '',
    sender: typeof row.sender === 'string' ? row.sender : '',
    createdAt: typeof row.created_at === 'string' ? row.created_at : '',
  };
}

export async function createSharedBouquet(draft: MakerDraft): Promise<string> {
  if (!supabase) {
    throw new BouquetApiError('unavailable', 'Sharing is not configured on this site yet.');
  }

  const { data, error } = await supabase.rpc('create_bouquet', {
    p_flowers: draft.flowers,
    p_greenery: draft.greenery,
    p_seed: draft.seed,
    p_layout_version: draft.layoutVersion,
    p_recipient: draft.recipient,
    p_message: draft.message,
    p_sender: draft.sender,
  });

  if (error) {
    throw new BouquetApiError('network', 'The bouquet could not be saved. Please try again.');
  }
  if (typeof data !== 'string' || !isBouquetId(data)) {
    throw new BouquetApiError('network', 'The bouquet was saved, but no link was returned.');
  }
  return data;
}

export async function fetchSharedBouquet(id: string): Promise<SharedBouquet> {
  if (!isBouquetId(id)) {
    throw new BouquetApiError('invalid', 'This bouquet link is not valid.');
  }
  if (!supabase) {
    throw new BouquetApiError('unavailable', 'This bouquet cannot be loaded right now.');
  }

  const { data, error } = await supabase.rpc('get_bouquet', { p_id: id });
  if (error) {
    throw new BouquetApiError('network', 'The bouquet could not be loaded. Please try again.');
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row || typeof row !== 'object') {
    throw new BouquetApiError('not-found', 'This bouquet could not be found.');
  }
  const parsed = parseSharedBouquet(row as Record<string, unknown>);
  if (!parsed) {
    throw new BouquetApiError('not-found', 'This bouquet could not be found.');
  }
  return parsed;
}
