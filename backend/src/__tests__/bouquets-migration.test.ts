import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const migration = fs.readFileSync(
  path.resolve(__dirname, '../../../supabase/migrations/0006_bouquets.sql'),
  'utf8'
);

describe('bouquets migration', () => {
  it('creates a constrained bouquets table with RLS and no public select policy', () => {
    expect(migration).toContain('CREATE TABLE IF NOT EXISTS public.bouquets');
    expect(migration).toContain('ALTER TABLE public.bouquets ENABLE ROW LEVEL SECURITY');
    expect(migration).toContain('jsonb_array_length(flowers) BETWEEN 6 AND 10');
    expect(migration).toContain("greenery IN ('broad-leaves', 'round-leaf', 'feathery')");
    expect(migration).toContain('CREATE POLICY bouquets_insert_anon');
    expect(migration).not.toMatch(/FOR SELECT/i);
    expect(migration).toContain('SECURITY DEFINER');
    expect(migration).toContain('SET search_path = public');
    expect(migration).toContain('CREATE OR REPLACE FUNCTION public.get_bouquet');
    expect(migration).toContain('CREATE OR REPLACE FUNCTION public.create_bouquet');
  });
});
