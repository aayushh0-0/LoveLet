# System Architecture

## Overview
The platform follows a modern full-stack architecture with a clear separation between the React frontend and a Node.js/Express backend, utilizing Supabase for data and storage needs.

## Frontend Architecture
- **Framework:** React 18+ with Vite for fast builds.
- **Language:** TypeScript for type safety.
- **State Management:**
    - **Zustand:** For lightweight, global application state (user session, UI state).
    - **React Query:** For server state synchronization and caching.
- **Styling:** Tailwind CSS for rapid UI development and consistent design tokens.
- **Animation:**
    - **Framer Motion:** For layout transitions, micro-interactions, and simple animations.
    - **GSAP:** For complex, choreographed sequences (e.g., the envelope opening).
- **Routing:** React Router for client-side navigation.

## Backend Architecture
- **Runtime:** Node.js.
- **Framework:** Express.js for RESTful API endpoints.
- **Validation:** Zod for rigorous input/output validation.
- **Authentication:** Supabase Auth (Google OAuth) handled via frontend SDK with JWT verification on the backend.

## Database
- **Provider:** Supabase (PostgreSQL).
- **Structure:** Normalized relational schema (see `DATABASE_SCHEMA.md`).
- **Access:** Phase 1 uses the Supabase client for Auth token verification and RLS-scoped profile lookup. Letter CRUD and upload APIs are not implemented.

## Storage
- **Provider:** Supabase Storage.
- **Usage:** Uploads are deferred. The prepared public bucket is private and has no anonymous read policy.

## Sharing Mechanism
- **Status:** Recipient routes and link generation are deferred. The schema stores only SHA-256 token hashes in owner-scoped rows; no public lookup is available.

## Deployment Architecture
- **Frontend:** Vercel (Edge-ready, automatic CI/CD).
- **Backend:** Render (Web Service).
- **Database/Auth/Storage:** Supabase.
- **Environment Management:** Multi-stage (.env.development, .env.production).
