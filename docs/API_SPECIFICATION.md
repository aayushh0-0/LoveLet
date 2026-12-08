# API Specification

## Base URL

- Local: `http://localhost:3000/api`
- Production: configure the backend's deployment URL.

## Implemented in Phase 1

### `GET /health`

Returns API status, timestamp, and whether Supabase credentials are configured.
This is a configuration check, not a live PostgreSQL connectivity probe.

### `GET /auth/me`

Requires `Authorization: Bearer <supabase_access_token>`. The backend verifies
the token with Supabase Auth and returns the verified user's profile.

## Response and error format

Successful responses use `{ "success": true, "data": ... }`. Errors use
`{ "success": false, "error": { "code": "...", "message": "..." } }`.

- `400 BAD_REQUEST`: Zod validation or malformed JSON.
- `401 UNAUTHORIZED`: missing, invalid, or expired access token.
- `403 FORBIDDEN`: request origin or access is forbidden.
- `404 NOT_FOUND`: route does not exist.
- `503 SERVICE_UNAVAILABLE`: Supabase credentials or service are unavailable.
- `500 INTERNAL_SERVER_ERROR`: unexpected server failure.

## Not implemented in Phase 1

Letter CRUD/autosave, media uploads, publishing, public link creation, and
recipient viewing are intentionally deferred. Existing design notes about
cards, uploads, and public endpoints are plans, not active API routes.
