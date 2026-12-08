# Database Schema

The versioned Supabase migrations are in `supabase/migrations/`. The original
schema is retained and extended by `0004_phase1_backend_foundation.sql`.

## Phase 1 tables

### `profiles`

- `id`: UUID primary key linked to `auth.users(id)` with cascading delete.
- `display_name`: name sourced from Supabase Auth metadata.
- `avatar_url`: avatar sourced from Supabase Auth metadata.
- `email`, `full_name`: retained fields used by the existing application.
- `created_at`, `updated_at`: managed timestamps.

An Auth trigger creates or updates the profile when a user signs up.

### `letters`

- `id`: UUID primary key.
- `owner_id`: authenticated user's UUID; equivalent to the requested `user_id`.
- `title`, `recipient_name`: letter labels.
- `template_type`: `birthday` or `apology`.
- `content`: JSONB letter content.
- `status`: `draft` or `published`.
- `version`: positive integer, default `1`.
- `created_at`, `updated_at`, `published_at`: timestamps.

The existing editor-oriented fields and related `letter_pages` and
`letter_elements` tables remain in place. No letter CRUD, autosave, or
publishing API is implemented in Phase 1.

### `media_assets`

The existing `media_assets` table is the equivalent of the requested
`letter_media` table; it is retained to avoid duplicating the established
schema. `owner_id` is the user id, `size_bytes` is the file size, and
`original_filename` is available for upload metadata. Media upload endpoints
are not implemented in Phase 1.

### `public_links`

- `id`: UUID primary key.
- `letter_id`: owning letter with cascading delete.
- `token_hash`: unique 64-character SHA-256 digest; raw bearer tokens are not
  stored.
- `is_active`, `created_at`, `revoked_at`: link state and timestamps.

Rows are visible only to the owner through RLS. There is no public token lookup
or recipient route in Phase 1.

## Row Level Security

RLS is enabled on profiles, letters, letter pages/elements, media assets, and
public links. Policies scope records to `auth.uid()` directly or through their
parent letter. Active templates are the only anonymous read-only catalog.
There is no anonymous policy for letters, drafts, media records, or public
links. The previously prepared public Storage bucket is made private and its
anonymous read policy is removed.
