-- Aesthetic Letters — Phase 2 Supabase Storage Buckets & Policies
-- Two-tier bucket strategy prepared for Phase 3 media uploads:
--   1. letter-media-private: draft/private photos & audio accessed via short-lived signed URLs only
--   2. letter-media-public: intentionally published assets under unguessable tokenized paths

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'letter-media-private',
    'letter-media-private',
    false,
    10485760,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/x-m4a', 'audio/webm']
  ),
  (
    'letter-media-public',
    'letter-media-public',
    true,
    10485760,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/x-m4a', 'audio/webm']
  )
ON CONFLICT (id) DO UPDATE
  SET public = EXCLUDED.public,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Private bucket: owner can manage files strictly under <owner_id>/...
DROP POLICY IF EXISTS private_media_owner_select ON storage.objects;
CREATE POLICY private_media_owner_select
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'letter-media-private'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS private_media_owner_insert ON storage.objects;
CREATE POLICY private_media_owner_insert
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'letter-media-private'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS private_media_owner_update ON storage.objects;
CREATE POLICY private_media_owner_update
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'letter-media-private'
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'letter-media-private'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS private_media_owner_delete ON storage.objects;
CREATE POLICY private_media_owner_delete
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'letter-media-private'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Public bucket: readable by anyone via direct object URL, writable/deletable only by owner
DROP POLICY IF EXISTS public_media_read ON storage.objects;
CREATE POLICY public_media_read
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'letter-media-public');

DROP POLICY IF EXISTS public_media_owner_write ON storage.objects;
CREATE POLICY public_media_owner_write
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'letter-media-public'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS public_media_owner_delete ON storage.objects;
CREATE POLICY public_media_owner_delete
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'letter-media-public'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
