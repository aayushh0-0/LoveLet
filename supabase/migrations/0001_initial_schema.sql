-- Aesthetic Letters — Phase 2 Initial PostgreSQL Schema
-- Central entity: public.letters (aligned with shared/src/index.ts and frontend editor store)

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Shared updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 1. User profiles linked to Supabase Auth
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Automatically provision a profile row on auth.users signup (e.g. Google OAuth)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', NEW.raw_user_meta_data ->> 'picture')
  )
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = COALESCE(EXCLUDED.full_name, public.profiles.full_name),
        avatar_url = COALESCE(EXCLUDED.avatar_url, public.profiles.avatar_url),
        updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 2. Templates (seeded with birthday and apology)
CREATE TABLE IF NOT EXISTS public.templates (
  id text PRIMARY KEY,
  name text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  primary_color text NOT NULL,
  accent_color text NOT NULL,
  default_envelope_config jsonb NOT NULL DEFAULT '{"envelopeColor":"#FFF9E8","waxSealColor":"#FF3EA5","waxSealType":"flower"}'::jsonb,
  default_environmental_effect text NOT NULL DEFAULT 'both'
    CHECK (default_environmental_effect IN ('petals', 'maple', 'both', 'none')),
  default_background_config jsonb NOT NULL DEFAULT '{"color":"#FFF9E8","texture":"paper-dots"}'::jsonb,
  default_font_family text NOT NULL DEFAULT 'body'
    CHECK (default_font_family IN ('display', 'body', 'script')),
  default_italic boolean NOT NULL DEFAULT false,
  preview_image_url text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_templates_updated_at
  BEFORE UPDATE ON public.templates
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 3. Letters (central user-owned entity)
CREATE TABLE IF NOT EXISTS public.letters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT '',
  recipient_name text NOT NULL DEFAULT '',
  template_id text REFERENCES public.templates(id) ON DELETE SET NULL,
  sharing_token text UNIQUE,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  is_public boolean NOT NULL DEFAULT false,
  envelope_config jsonb NOT NULL DEFAULT '{"envelopeColor":"#FFF9E8","waxSealColor":"#FF3EA5","waxSealType":"flower"}'::jsonb,
  environmental_effect text NOT NULL DEFAULT 'both'
    CHECK (environmental_effect IN ('petals', 'maple', 'both', 'none')),
  music_url text,
  version integer NOT NULL DEFAULT 1 CHECK (version >= 1),
  last_auto_saved_at timestamptz,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_letters_publish_consistency CHECK (
    (status = 'draft' AND is_public = false)
    OR
    (status = 'published' AND is_public = true AND sharing_token IS NOT NULL AND published_at IS NOT NULL)
  )
);

CREATE TRIGGER trg_letters_updated_at
  BEFORE UPDATE ON public.letters
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_letters_owner_id ON public.letters(owner_id);
CREATE INDEX IF NOT EXISTS idx_letters_owner_updated ON public.letters(owner_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_letters_sharing_token ON public.letters(sharing_token)
  WHERE sharing_token IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_letters_published_public ON public.letters(status, is_public)
  WHERE status = 'published' AND is_public = true;

-- 4. Letter pages (multi-page ordering, layout, background)
CREATE TABLE IF NOT EXISTS public.letter_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  letter_id uuid NOT NULL REFERENCES public.letters(id) ON DELETE CASCADE,
  order_index integer NOT NULL CHECK (order_index >= 0),
  layout_type text NOT NULL DEFAULT 'centered'
    CHECK (layout_type IN ('centered', 'scrapbook', 'split')),
  background_config jsonb NOT NULL DEFAULT '{"color":"#FFF9E8","texture":"paper-dots"}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_letter_pages_order UNIQUE (letter_id, order_index)
);

CREATE TRIGGER trg_letter_pages_updated_at
  BEFORE UPDATE ON public.letter_pages
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_letter_pages_letter_order
  ON public.letter_pages(letter_id, order_index);

-- 5. Letter elements (text, photo, sticker, audio inside a page)
CREATE TABLE IF NOT EXISTS public.letter_elements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id uuid NOT NULL REFERENCES public.letter_pages(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('text', 'photo', 'sticker', 'audio')),
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  style_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  order_index integer NOT NULL CHECK (order_index >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_letter_elements_order UNIQUE (page_id, order_index)
);

CREATE TRIGGER trg_letter_elements_updated_at
  BEFORE UPDATE ON public.letter_elements
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_letter_elements_page_order
  ON public.letter_elements(page_id, order_index);

-- 6. Media assets metadata (prepared for Phase 3 Supabase Storage uploads)
CREATE TABLE IF NOT EXISTS public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  letter_id uuid NOT NULL REFERENCES public.letters(id) ON DELETE CASCADE,
  bucket text NOT NULL CHECK (bucket IN ('letter-media-private', 'letter-media-public')),
  storage_path text NOT NULL UNIQUE,
  media_type text NOT NULL CHECK (media_type IN ('image', 'audio')),
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_media_assets_letter_id ON public.media_assets(letter_id);
CREATE INDEX IF NOT EXISTS idx_media_assets_owner_id ON public.media_assets(owner_id);
