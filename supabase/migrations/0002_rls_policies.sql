-- Aesthetic Letters — Phase 2 Row Level Security (RLS) Policies
-- Design principle:
--   1. Every table enables RLS explicitly.
--   2. Authenticated users can access/modify ONLY their own profiles, letters, pages, elements, and media.
--   3. Drafts are NEVER publicly accessible.
--   4. No blanket anon SELECT policy is placed on letters/letter_pages/letter_elements so published letters
--      cannot be enumerated; Phase 3 recipient viewing uses a dedicated token-scoped backend/RPC boundary.

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.letters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.letter_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.letter_elements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;

-- Profiles: strictly self-scoped
DROP POLICY IF EXISTS profiles_select_own ON public.profiles;
CREATE POLICY profiles_select_own
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
CREATE POLICY profiles_update_own
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Templates: read-only active catalog for anon and authenticated clients
DROP POLICY IF EXISTS templates_select_active ON public.templates;
CREATE POLICY templates_select_active
  ON public.templates
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Letters: strict owner-only CRUD (never trust client-supplied owner_id)
DROP POLICY IF EXISTS letters_select_own ON public.letters;
CREATE POLICY letters_select_own
  ON public.letters
  FOR SELECT
  TO authenticated
  USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS letters_insert_own ON public.letters;
CREATE POLICY letters_insert_own
  ON public.letters
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS letters_update_own ON public.letters;
CREATE POLICY letters_update_own
  ON public.letters
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS letters_delete_own ON public.letters;
CREATE POLICY letters_delete_own
  ON public.letters
  FOR DELETE
  TO authenticated
  USING (auth.uid() = owner_id);

-- Letter pages: owner verified via parent letter
DROP POLICY IF EXISTS letter_pages_owner_all ON public.letter_pages;
CREATE POLICY letter_pages_owner_all
  ON public.letter_pages
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.letters l
      WHERE l.id = letter_pages.letter_id
        AND l.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.letters l
      WHERE l.id = letter_pages.letter_id
        AND l.owner_id = auth.uid()
    )
  );

-- Letter elements: owner verified via parent page -> letter
DROP POLICY IF EXISTS letter_elements_owner_all ON public.letter_elements;
CREATE POLICY letter_elements_owner_all
  ON public.letter_elements
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.letter_pages p
      JOIN public.letters l ON l.id = p.letter_id
      WHERE p.id = letter_elements.page_id
        AND l.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.letter_pages p
      JOIN public.letters l ON l.id = p.letter_id
      WHERE p.id = letter_elements.page_id
        AND l.owner_id = auth.uid()
    )
  );

-- Media assets: owner-only metadata access
DROP POLICY IF EXISTS media_assets_owner_all ON public.media_assets;
CREATE POLICY media_assets_owner_all
  ON public.media_assets
  FOR ALL
  TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (
    auth.uid() = owner_id
    AND EXISTS (
      SELECT 1
      FROM public.letters l
      WHERE l.id = media_assets.letter_id
        AND l.owner_id = auth.uid()
    )
  );
