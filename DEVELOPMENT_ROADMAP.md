# Development Roadmap

## Phase 0: Foundation (Current)
- [x] Workspace inspection.
- [x] Architecture and Design documentation.
- [x] Documentation consistency audit (complete).
- [ ] Project initialization (Repo, folder structure).

## Phase 1: Project Setup and Frontend Foundation
- **Goal:** Establish the repository structure, core frontend tooling, and design system implementation.
- **Tasks:**
    - Initialize Mono-repo (Vite + Express) with folder structure.
    - Configure Vite + React 18 + TypeScript.
    - Configure Tailwind CSS with design tokens (Butter Cream, Forest Green, Hot Pink).
    - Set up ESLint, Prettier, and TypeScript strict mode.
    - Implement base layout components and responsive grid.
    - Implement animation foundation (Framer Motion for UI transitions, GSAP for choreographed sequences).
    - Configure Vercel deployment pipeline (skeleton).
    - Set up Supabase project and local development environment.

## Phase 2: Backend and Authentication
- **Goal:** Build the Express API layer, Supabase integration, and Google OAuth authentication.
- **Tasks:**
    - Initialize Express.js server with Zod validation middleware.
    - Implement Supabase Auth + Google OAuth integration.
    - Implement JWT verification middleware for protected routes.
    - Create database migrations: profiles, cards, pages, elements, templates.
    - **Implement `version` field and `last_auto_saved_at` in `cards` table for optimistic concurrency.**
    - Implement Row Level Security (RLS) policies.
    - Implement protected API endpoints: cards (CRUD), pages (CRUD), elements (CRUD).
    - Implement public endpoint: `GET /public/view/:sharing_token` (no auth required).
    - Implement media upload endpoint with file-type/size validation and signed URL flow.
    - Configure Render deployment pipeline.

## Phase 3: Template Gallery and Card Editor
- **Goal:** Enable card creation from templates and a fully customizable editor.
- **Tasks:**
    - Implement template gallery (`GET /templates`, `GET /templates/:id`).
    - Implement "Duplicate from template" functionality.
    - Build Card Editor canvas with multi-page support.
    - Implement text and typography editing.
    - Implement Public View recipient page by token.
    - Implement card draft saving and auto-save with `version` field for optimistic concurrency.
    - Implement card publishing/unpublishing (triggers media visibility shift from private to public bucket).

## Phase 4: Polish & Performance
- **Goal:** Production-grade refinement.
- **Tasks:**
    - Advanced typography controls.
    - Accessibility audit (ARIA, reduced motion).
    - Performance optimization (Asset lazy loading).
    - SEO and Social sharing metadata (OpenGraph).

## Testing Requirements
- **Unit Tests:** Vitest for utility functions and Zod schemas.
- **Component Tests:** React Testing Library for UI components.
- **E2E Tests:** Playwright for the critical "Create -> Share -> View" journey.
- **Manual QA:** Cross-browser and mobile device testing for the recipient experience.
