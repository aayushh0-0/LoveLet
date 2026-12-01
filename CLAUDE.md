# CLAUDE.md

## Project Vision
Aesthetic Digital Letters, Cards & Memories platform. A whimsical, premium digital experience for sharing personal sentiments.

## Tech Stack
- **Frontend:** React (Vite), TypeScript, Tailwind CSS, Framer Motion, GSAP, Zustand, React Query, React Router.
- **Backend:** Node.js, Express, Zod.
- **Infrastructure:** Supabase (PostgreSQL, Auth, Storage), Vercel (Frontend), Render (Backend).

## Coding Conventions
- **Naming:** PascalCase for React components, camelCase for variables/functions, kebab-case for files.
- **Components:** Functional components with TypeScript interfaces for props.
- **Style:** Tailwind for CSS; use theme tokens from `DESIGN_SYSTEM.md`.
- **Logic:** Keep business logic in custom hooks or utility functions, separate from UI.
- **Validation:** Always use Zod for API request bodies and environment variables.

## Architecture Rules
- **Shared Types:** Keep common types in a shared location to be used by both frontend and backend.
- **API Design:** RESTful endpoints. Public viewing must be optimized for performance and mobile access.
- **Security:** Use Supabase RLS and JWT verification. Never expose secret keys to the client.

## Development Workflow
- **Planning:** Create/update documentation before implementing major features.
- **Testing:** Verify the recipient experience on mobile-view simulations frequently.
- **Incremental:** Build and deploy small, functional units.

## Rules Against Unnecessary Rewrites
- Do not refactor stable components unless they violate new architectural requirements.
- Maintain consistency with existing animation patterns (Framer Motion for UI, GSAP for sequences).
- Keep the design system's "Butter Cream, Forest Green, Hot Pink" palette as the source of truth.
