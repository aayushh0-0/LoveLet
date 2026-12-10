# Backend Setup (Phase 1)

## Architecture

The backend is an Express 4 + TypeScript service under `backend/`.

- `src/config`: Zod-validated environment configuration.
- `src/routes` and `src/controllers`: API route registration and HTTP handlers.
- `src/services`: Supabase Auth/profile integration and health status.
- `src/middleware`: Bearer-token authentication, request validation, CORS,
  request IDs/logging, and centralized error handling.
- `src/lib/supabase.ts`: server-side anon and optional admin clients.
- `supabase/migrations`: version-controlled PostgreSQL schema, RLS, and Storage
  setup.

The API currently implements `GET /api/health` and protected `GET /api/auth/me`.
Letter CRUD/autosave, uploads, publishing, and public recipient routes are not
implemented in this phase.

## Configure environment

Create `backend/.env` locally (never commit `.env` files or secrets) and set:

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | `development`, `test`, or `production` |
| `PORT` | Express listening port (default `3000`) |
| `LOG_LEVEL` | `debug`, `info`, `warn`, or `error` |
| `FRONTEND_URL` | Exact browser origin allowed by CORS (e.g. `http://localhost:5173`) |
| `CORS_ALLOWED_ORIGINS` | Optional comma-separated list of additional allowed origins |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key used for Auth verification and RLS-scoped requests |
| `SUPABASE_SECRET_KEY` | Optional server-only secret key; used for protected server operations |

Never put `SUPABASE_SECRET_KEY` or `SUPABASE_SERVICE_ROLE_KEY` in a `VITE_*`
variable or frontend environment file. Legacy `SUPABASE_ANON_KEY` and
`SUPABASE_SERVICE_ROLE_KEY` names remain supported by the backend. No real
credentials or project IDs should be committed to the repository.

Separately create `frontend/.env` locally for the Vite client:

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Backend API base URL (e.g. `http://localhost:3000/api`) |
| `VITE_PUBLIC_APP_URL` | Public origin used when building share links |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase client publishable key (or legacy `VITE_SUPABASE_ANON_KEY`) |

Vite rejects secret/service-role variables with a `VITE_` prefix.

## Supabase Dashboard and Google Cloud setup

This repository contains configuration and migration files only. No external
Dashboard or Google Cloud settings have been applied for you.

1. Create or select your Supabase project. In **Project Settings → API**, copy
   the **Project URL** and **Publishable key** into `backend/.env`. Configure the
   frontend's `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` with the same
   project values.
2. In **Authentication → URL Configuration**, set the Site URL to your frontend
   origin and add the callback URL to the redirect allow list:
   `http://localhost:5173/auth/callback` for local development. Add your actual
   production callback only when you have chosen that origin.
3. In **Authentication → Providers → Google**, enable Google and enter the OAuth
   client ID and client secret created in Google Cloud. These are provider
   credentials for Supabase; do not put the client secret into the frontend.
4. In Google Cloud Console, configure the OAuth consent screen and create an
   OAuth client of type **Web application**. Add the actual frontend origin to
   authorized JavaScript origins. Add Supabase's displayed callback URI
   (`https://<your-project-ref>.supabase.co/auth/v1/callback`) as an authorized
   redirect URI. Copy the generated client ID and secret into the Supabase
   Google provider configuration. Use the actual project ref provided by your
   Supabase project; no project ID is assumed here.
5. If using the local Supabase CLI, its Google provider reads
   `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` and
   `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET` as declared in `supabase/config.toml`.
   Set those in the CLI's local secret environment only if you intend to test
   Google OAuth against the local stack.
6. Configure `FRONTEND_URL` in `backend/.env` to the exact frontend origin.
   The backend allows that origin only.

## Apply database migrations

With the Supabase CLI installed and the local stack running:

```sh
npx supabase start
npx supabase db reset
```

`db reset` applies migrations and the seed data to the local database. For a
hosted project, use the Supabase CLI's linked-project migration workflow after
reviewing the SQL and selecting the intended project. Do not copy a project ref
or credentials from an example.

Migration `0004_phase1_backend_foundation.sql` extends the existing schema,
stores any previous published share token as a SHA-256 hash, removes the raw
token column, and disables anonymous reads from the prepared public Storage
bucket. Phase 1 deliberately provides no public-link lookup endpoint, so this
does not enable recipient sharing.

## Run and verify locally

From the repository root, use separate terminals:

```sh
npm run dev -w backend
npm run dev -w frontend
```

Backend checks:

```sh
npm run test -w backend
npm run typecheck -w backend
npm run build -w backend
```

Repository-wide checks:

```sh
npm test
npm run typecheck
npm run build
```

The health endpoint is `http://localhost:3000/api/health`. Supabase-backed
authentication returns `503` until valid Supabase URL/key configuration is
provided; missing, invalid, or expired bearer tokens return `401`.
