import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const supabaseDir = path.resolve(__dirname, '../../../supabase');

function readSql(relativePath: string): string {
  return fs.readFileSync(path.join(supabaseDir, relativePath), 'utf8');
}

describe('Supabase Migrations & Security Policy Verification', () => {
  const schemaSql = readSql('migrations/0001_initial_schema.sql');
  const rlsSql = readSql('migrations/0002_rls_policies.sql');
  const storageSql = readSql('migrations/0003_storage_buckets.sql');
  const seedSql = readSql('seed.sql');

  it('defines letters as the central entity with required tables and foreign keys', () => {
    expect(schemaSql).toContain('CREATE TABLE IF NOT EXISTS public.profiles');
    expect(schemaSql).toContain('CREATE TABLE IF NOT EXISTS public.templates');
    expect(schemaSql).toContain('CREATE TABLE IF NOT EXISTS public.letters');
    expect(schemaSql).toContain('CREATE TABLE IF NOT EXISTS public.letter_pages');
    expect(schemaSql).toContain('CREATE TABLE IF NOT EXISTS public.letter_elements');
    expect(schemaSql).toContain('CREATE TABLE IF NOT EXISTS public.media_assets');

    // Foreign-key relationships & cascade deletes
    expect(schemaSql).toContain('REFERENCES auth.users(id) ON DELETE CASCADE');
    expect(schemaSql).toContain('REFERENCES public.profiles(id) ON DELETE CASCADE');
    expect(schemaSql).toContain('REFERENCES public.letters(id) ON DELETE CASCADE');
    expect(schemaSql).toContain('REFERENCES public.letter_pages(id) ON DELETE CASCADE');

    // Enforce draft/published consistency
    expect(schemaSql).toContain("status = 'draft' AND is_public = false");
    expect(schemaSql).toContain('trg_letters_updated_at');
  });

  it('creates indexes for owner queries, sharing token lookup, and page/element ordering', () => {
    expect(schemaSql).toContain('idx_letters_owner_id');
    expect(schemaSql).toContain('idx_letters_sharing_token');
    expect(schemaSql).toContain('idx_letter_pages_letter_order');
    expect(schemaSql).toContain('idx_letter_elements_page_order');
  });

  it('enables RLS on every table and prevents insecure public exposure of letters or drafts', () => {
    const tables = [
      'public.profiles',
      'public.templates',
      'public.letters',
      'public.letter_pages',
      'public.letter_elements',
      'public.media_assets',
    ];

    for (const table of tables) {
      expect(rlsSql).toContain(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY;`);
    }

    // Owner isolation checks
    expect(rlsSql).toContain('USING (auth.uid() = owner_id)');
    expect(rlsSql).toContain('WITH CHECK (auth.uid() = owner_id)');

    // Must never grant blanket anon SELECT on letters
    expect(rlsSql).not.toMatch(/CREATE POLICY\s+\S+\s+ON\s+public\.letters[\s\S]*?TO\s+anon/i);
  });

  it('configures private and public storage buckets with owner-scoped policies', () => {
    expect(storageSql).toContain("'letter-media-private'");
    expect(storageSql).toContain("'letter-media-public'");
    expect(storageSql).toContain('(storage.foldername(name))[1] = auth.uid()::text');
  });

  it('seeds exactly the two approved initial templates (birthday and apology)', () => {
    expect(seedSql).toContain("'birthday'");
    expect(seedSql).toContain("'Birthday Surprise'");
    expect(seedSql).toContain("'apology'");
    expect(seedSql).toContain("'A Heartfelt Apology'");
    expect(seedSql).not.toContain("'romantic'");
    expect(seedSql).not.toContain("'friendship'");
    expect(seedSql).not.toContain("'seasonal'");
  });
});
