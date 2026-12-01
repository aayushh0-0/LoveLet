# Security Plan

## Authentication Security
- Use Supabase Auth for Google OAuth.
- Frontend: Securely handle session tokens.
- Backend: Middleware to verify JWTs on every request to `/api/*` (except public routes).

## Authorization (Ownership)
- **RLS (Row Level Security):** Enforce at the PostgreSQL level that `auth.uid() == creator_id`.
- **API Checks:** Express endpoints must verify that the user requesting a change owns the resource.

## Database Security
- Hide Supabase Service Role keys.
- Use environment variables for all sensitive credentials.
- Implement rate limiting on API endpoints to prevent abuse.

## File Uploads
- Use Supabase Storage policies to restrict uploads to authenticated users.
- **Two-tier bucket strategy:**
  - **Private Bucket:** For draft media (cards not yet published). Accessed via signed URLs only. Never publicly accessible.
  - **Public Bucket:** For published media (cards marked `is_public`). Publicly accessible only via unguessable tokenized paths.
- Validate file types (e.g., only `image/*`, `audio/*`) and limit file sizes (e.g., 5MB per photo, 10MB per audio).
- Use signed URLs for temporary private upload access.
- Public assets must only be publicly accessible when explicitly intended via card publication.

### Audio Upload Validation
- Supported formats: `audio/mpeg`, `audio/wav`, `audio/m4a`.
- Max file size: 10MB per audio file.
- **Licensing:** Background music must be sourced from curated royalty-free/licensed tracks. User-uploaded audio is subject to copyright terms; users must confirm they hold rights to uploaded content.


## Public Links (The Recipient View)
- Use unguessable UUIDs or high-entropy tokens for `sharing_token`.
- Do not use incrementing IDs in public URLs.
- Ensure the public view endpoint only returns data marked as `published`.

## Privacy
- Option for users to password-protect a specific card (Future phase).
- Clear "Delete Account" functionality that removes all associated cards and media.
