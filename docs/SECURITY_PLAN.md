# Security Plan

## Authentication Security
- Use Supabase Auth for Google OAuth.
- Frontend: Securely handle session tokens.
- Backend: Verify Supabase access tokens with Supabase Auth before protected route handlers.
- Never trust a user id supplied by the frontend for authorization.

## Authorization (Ownership)
- **RLS (Row Level Security):** Enforce ownership for profiles, letters, pages, elements, media metadata, and public-link metadata.
- **API Checks:** Authenticated endpoints use the verified Supabase user. Database policies remain the ownership boundary.
- Anonymous recipients cannot select letters, drafts, media metadata, or public-link rows.

## Database Security
- Hide Supabase Service Role keys.
- Use environment variables for all sensitive credentials.
- Implement rate limiting on API endpoints to prevent abuse.
- Store only SHA-256 hashes for public-link bearer tokens; never store the raw token.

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


## Public Links (Deferred)
- Public link generation and recipient routes are not implemented in Phase 1.
- Keep link rows owner-only and persist only token hashes.
- Before enabling recipient access in a future phase, scope lookup to active links
  and published letters; never allow a draft to be retrieved anonymously.

## Privacy
- Option for users to password-protect a specific card (Future phase).
- Clear "Delete Account" functionality that removes all associated cards and media.
