-- Align the existing schema with the Phase 1 backend contract.
-- Legacy raw share tokens are converted to hashes before the raw column is removed.

ALTER TABLE public.profiles
  ADD COLUMN display_name text;

UPDATE public.profiles
SET display_name = full_name
WHERE display_name IS NULL;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_display_name text;
  user_avatar_url text;
BEGIN
  user_display_name := COALESCE(
    NEW.raw_user_meta_data ->> 'display_name',
    NEW.raw_user_meta_data ->> 'full_name',
    NEW.raw_user_meta_data ->> 'name'
  );
  user_avatar_url := COALESCE(
    NEW.raw_user_meta_data ->> 'avatar_url',
    NEW.raw_user_meta_data ->> 'picture'
  );

  INSERT INTO public.profiles (id, email, full_name, display_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    user_display_name,
    user_display_name,
    user_avatar_url
  )
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = COALESCE(EXCLUDED.full_name, public.profiles.full_name),
        display_name = COALESCE(EXCLUDED.display_name, public.profiles.display_name),
        avatar_url = COALESCE(EXCLUDED.avatar_url, public.profiles.avatar_url),
        updated_at = now();

  RETURN NEW;
END;
$$;

ALTER TABLE public.letters
  ADD COLUMN content jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN template_type text;

UPDATE public.letters
SET template_type = CASE
  WHEN template_id IN ('birthday', 'apology') THEN template_id
  ELSE 'birthday'
END
WHERE template_type IS NULL;

ALTER TABLE public.letters
  ALTER COLUMN template_type SET DEFAULT 'birthday',
  ALTER COLUMN template_type SET NOT NULL,
  ADD CONSTRAINT letters_template_type_check
    CHECK (template_type IN ('birthday', 'apology'));

ALTER TABLE public.media_assets
  ADD COLUMN original_filename text NOT NULL DEFAULT '';

CREATE TABLE public.public_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  letter_id uuid NOT NULL REFERENCES public.letters(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE
    CHECK (token_hash ~ '^[0-9a-f]{64}$'),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  CONSTRAINT public_links_revocation_consistency
    CHECK (is_active = (revoked_at IS NULL))
);

CREATE INDEX idx_public_links_letter_id ON public.public_links(letter_id);

ALTER TABLE public.public_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY public_links_select_own
  ON public.public_links
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.letters l
      WHERE l.id = public_links.letter_id
        AND l.owner_id = auth.uid()
    )
  );

CREATE POLICY public_links_insert_own
  ON public.public_links
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.letters l
      WHERE l.id = public_links.letter_id
        AND l.owner_id = auth.uid()
    )
  );

CREATE POLICY public_links_update_own
  ON public.public_links
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.letters l
      WHERE l.id = public_links.letter_id
        AND l.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.letters l
      WHERE l.id = public_links.letter_id
        AND l.owner_id = auth.uid()
    )
  );

CREATE POLICY public_links_delete_own
  ON public.public_links
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.letters l
      WHERE l.id = public_links.letter_id
        AND l.owner_id = auth.uid()
    )
  );

-- Preserve previously published links without retaining their raw bearer tokens.
INSERT INTO public.public_links (letter_id, token_hash, is_active, created_at)
SELECT
  id,
  encode(extensions.digest(sharing_token, 'sha256'), 'hex'),
  true,
  created_at
FROM public.letters
WHERE sharing_token IS NOT NULL
  AND status = 'published'
  AND is_public = true
ON CONFLICT (token_hash) DO NOTHING;

ALTER TABLE public.letters
  DROP CONSTRAINT chk_letters_publish_consistency;

DROP INDEX IF EXISTS public.idx_letters_sharing_token;

ALTER TABLE public.letters
  DROP COLUMN sharing_token,
  ADD CONSTRAINT chk_letters_publish_consistency CHECK (
    (status = 'draft' AND is_public = false)
    OR
    (status = 'published' AND is_public = true AND published_at IS NOT NULL)
  );

-- Keep the existing media_assets table as the letter_media equivalent:
-- owner_id is the authenticated user id and size_bytes is file_size.

-- Public sharing and uploads are not part of Phase 1. Do not leave a publicly
-- readable Storage bucket or policy enabled while those features are absent.
UPDATE storage.buckets
SET public = false
WHERE id = 'letter-media-public';

DROP POLICY IF EXISTS public_media_read ON storage.objects;
