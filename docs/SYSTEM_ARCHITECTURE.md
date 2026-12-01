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
- **Access:** Direct Supabase Client access is restricted to **Authentication and Storage uploads**. All card/page/element business logic flows through the Express API to ensure unified Zod validation and ownership checks.

## Storage
- **Provider:** Supabase Storage.
- **Usage:** Photos, audio recordings, and custom assets.
- **Security:** Two-tier bucket strategy. **Draft/private media** (unpublished cards) is stored in a private bucket accessed via signed URLs. **Published media** (cards marked `is_public`) is stored in a public bucket with unguessable tokenized paths. Signed URLs are used for temporary private upload access.

## Sharing Mechanism
- **Tokens:** Each published card is assigned a high-entropy, unguessable UUID/Token.
- **Links:** `https://letters.app/view/{sharing_token}`.
- **Access Control:** Cards are marked as `published` and `is_public` to be viewable without authentication.

## Deployment Architecture
- **Frontend:** Vercel (Edge-ready, automatic CI/CD).
- **Backend:** Render (Web Service).
- **Database/Auth/Storage:** Supabase.
- **Environment Management:** Multi-stage (.env.development, .env.production).
