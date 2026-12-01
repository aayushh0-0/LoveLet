# Database Schema

## Tables

### `profiles`
User profiles linked to Supabase Auth users.
- `id`: uuid (PK, references auth.users)
- `email`: string (unique)
- `full_name`: string
- `avatar_url`: string
- `created_at`: timestamp

### `cards`
Main entity for the digital letters/cards.
- `id`: uuid (PK)
- `creator_id`: uuid (FK -> profiles.id)
- `title`: string
- `sharing_token`: string (unique, indexed)
- `template_id`: string (optional)
- `status`: enum ('draft', 'published')
- `version`: integer (default 1) — for optimistic concurrency
- `last_auto_saved_at`: timestamp
- `envelope_config`: jsonb (color, wax_seal_type, recipient_name)
- `music_url`: string
- `environmental_effect`: string (e.g., 'falling_petals')
- `created_at`: timestamp
- `updated_at`: timestamp
- `is_public`: boolean (default: false)

### `pages`
Multi-page support for each card.
- `id`: uuid (PK)
- `card_id`: uuid (FK -> cards.id, ON DELETE CASCADE)
- `order_index`: integer
- `layout_type`: string
- `background_config`: jsonb
- `created_at`: timestamp

### `elements`
Components placed within a page (text, photos, stickers).
- `id`: uuid (PK)
- `page_id`: uuid (FK -> pages.id, ON DELETE CASCADE)
- `type`: enum ('text', 'photo', 'sticker', 'audio')
- `content`: jsonb (text string, image URL, audio URL)
- `style_config`: jsonb (position, rotation, scale, font_family, color)
- `order_index`: integer

### `templates`
Pre-defined card structures.
- `id`: string (PK)
- `name`: string
- `category`: string
- `config`: jsonb (default pages, elements, styles)
- `thumbnail_url`: string

## Relationships
- A `profile` owns many `cards`.
- A `card` has many `pages`.
- A `page` has many `elements`.

## Constraints & Indexes
- Index on `cards.sharing_token` for fast lookup of public links.
- Index on `cards.creator_id` for dashboard queries.
- Composite index on `pages.card_id` and `pages.order_index`.
- Check constraint on `elements.type` values.
- RLS (Row Level Security) enabled on all tables to ensure only creators can edit their own cards.

## Concurrency & Optimistic Locking
- `cards.version` is incremented on every `PATCH /cards/:id` update.
- API clients must pass the current `version` in the request body when updating a card.
- If the stored `version` does not match, the API returns `409 Conflict` to prevent stale updates from overwriting newer edits.
