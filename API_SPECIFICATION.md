# API Specification

## Base URL
- Local: `http://localhost:3000/api`
- Production: `https://api.letters.app/api`

## Authentication
All protected routes require a `Authorization: Bearer <supabase_jwt>` header.

## Endpoints

### Cards
- `GET /cards`: List user's cards (Dashboard).
- `POST /cards`: Create a new card (optionally from template).
- `GET /cards/:id`: Get full card details for editing.
- `PATCH /cards/:id`: Update card settings/envelope (supports `version` for optimistic concurrency).
- `DELETE /cards/:id`: Delete a card.

### Templates
- `GET /templates`: List all available templates.
- `GET /templates/:id`: Get specific template details.

### Pages & Elements (Atomic or Batch)
- `POST /cards/:id/pages`: Add a page.
- `PATCH /pages/:id`: Update page configuration.
- `DELETE /pages/:id`: Remove a page.
- `POST /pages/:id/elements`: Add an element (photo, text, etc.).
- `PATCH /elements/:id`: Update element properties (position, content).

### Public Access (No Auth Required)
- `GET /public/view/:sharing_token`: Fetch card content for the recipient.

### Media
- `POST /media/upload`: Upload media (Photo/Audio).
  - **Validation:** 
    - Images: `image/jpeg`, `image/png`, `image/webp`. Max 5MB.
    - Audio: `audio/mpeg`, `audio/wav`, `audio/m4a`. Max 10MB.
  - **Logic:** Server provides a signed upload path to a `private/` or `public/` bucket based on card status.
  - **Music:** Background music selection from a curated list of licensed/royalty-free tracks.
- `DELETE /media/:id`: Delete an uploaded asset (owner only).

## Request/Response Structures

### Example: GET /public/view/:token
**Response (200 OK):**
```json
{
  "id": "uuid",
  "envelope": { "color": "#FFFDD0", "recipient": "Sarah" },
  "pages": [
    {
      "order": 0,
      "elements": [
        { "type": "text", "content": "I love you", "style": { "font": "Giggles" } }
      ]
    }
  ],
  "music_url": "...",
  "effect": "petals"
}
```

## Error Handling
- `400 Bad Request`: Validation failure (Zod error details included).
- `401 Unauthorized`: Missing or invalid JWT.
- `403 Forbidden`: Attempting to edit a card the user doesn't own.
- `404 Not Found`: Card or sharing token doesn't exist.
- `500 Internal Server Error`: Unexpected server failure.
