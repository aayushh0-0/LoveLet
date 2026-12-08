-- Aesthetic Letters — Grant minimum required PostgreSQL table privileges
-- Preserves all existing RLS policies on public_links, letters, letter_pages,
-- letter_elements, profiles, media_assets, and templates.
--
-- Root cause addressed:
--   PostgreSQL checks table-level ACL grants separately from RLS policies.
--   Migrations 0001 and 0004 enabled RLS and defined policies, but omitted explicit
--   GRANT statements for `authenticated` (owner publish/revoke) and `service_role`
--   (backend server-only token verification & public letter projection), resulting
--   in SQLSTATE 42501 (`permission denied for table public_links`).

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Keep private tables and token hashes completely inaccessible to PUBLIC and `anon`
REVOKE ALL ON TABLE
  public.profiles,
  public.letters,
  public.letter_pages,
  public.letter_elements,
  public.media_assets,
  public.public_links
FROM PUBLIC, anon;

-- Active templates catalog read-only (governed by templates_select_active RLS)
GRANT SELECT ON TABLE public.templates TO anon, authenticated;

-- Authenticated owner operations (strictly constrained by owner-only RLS policies)
GRANT SELECT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.letters TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.letter_pages TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.letter_elements TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.media_assets TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.public_links TO authenticated;

-- Server-only public-link verification (`service_role` in backend only, strictly read-only SELECT)
REVOKE ALL ON TABLE public.public_links FROM service_role;
GRANT SELECT ON TABLE public.public_links TO service_role;
GRANT SELECT ON TABLE public.letters TO service_role;
GRANT SELECT ON TABLE public.letter_pages TO service_role;
GRANT SELECT ON TABLE public.letter_elements TO service_role;
