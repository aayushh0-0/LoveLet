# Claude Code Prompt — Rebuild the Aesthetic Letters Landing Page

You are working inside my existing React + Vite + TypeScript monorepo.
The attached/reference image at `reference/landing-page-reference.png` is the
visual target. The asset pack is in `assets/` and `styles/`.

## Non-negotiable workflow
1. Inspect the existing codebase, `CLAUDE.md`, design-system docs, routes and components.
2. Do not replace the monorepo, router, state management, or existing envelope animation.
3. Make a short implementation plan and identify files to change before editing.
4. Use the supplied reference as visual direction, not as a flat screenshot background.
5. Use semantic React components and real HTML text/buttons/navigation. Never bake the UI text into an image.
6. Integrate the SVGs and CSS tokens from this pack. Copy assets into the project's public/assets or equivalent path and fix URLs to match.
7. If the original still-life hero photograph is unavailable, do not fake it with the screenshot. Build a tasteful CSS/SVG layered stationery scene and leave a clearly documented slot for a properly licensed text-free hero photograph.

## Target composition
- Warm parchment/cream full-screen landing page with a thin antique-gold ornamental frame.
- Top navigation inside a softly translucent parchment bar, logo on the left, subtle center divider ornament, links on the right.
- Hero is a large photographic stationery still-life: foliage and tiny white flowers in upper-left, folded cream envelope and burgundy wax seal on left, ink bottle upper-right, handwritten letter and fountain pen on right, dark green fabric/book lower-right, scattered rose petals.
- Keep the central text area bright and calm enough for readable forest-green typography.
- Centered wax-seal/envelope emblem above the eyebrow.
- Eyebrow: “ROMANTIC • WHIMSICAL • PREMIUM”.
- Large three-line editorial headline: “Create moments / that / last forever.” with the final phrase italic.
- Short centered supporting paragraph.
- Two CTAs: forest-green filled “Browse Templates” and parchment outlined “Create a Letter”.
- Fine gold dividers, small heart/bow/sparkle ornaments and a handwritten “My dearest,” preview near the bottom.
- Responsive behavior: on mobile, preserve legibility, stack CTAs, simplify edge decorations and never overflow.

## Quality bar
- Match the reference composition, palette, visual hierarchy, and material feeling.
- Avoid generic SaaS cards, glassmorphism, loud gradients, huge empty spaces, low-contrast text, emoji decorations, or random clipart.
- Use forest green for primary actions; pink only as a deliberate accent.
- Use real font files only if their licences are confirmed. Otherwise use the documented CSS fallbacks.
- Every link and CTA must navigate to a real route.
- Respect prefers-reduced-motion and keyboard focus.
- Test desktop 1440px, laptop 1280px, tablet 768px, and mobile 390px.
- Run TypeScript and production build. Use browser screenshots if tooling is available.

## Deliverables
- A polished landing page matching the reference direction.
- A list of changed files and asset paths.
- Screenshots at desktop and mobile sizes if browser tooling exists.
- Build/test results and honest remaining limitations.
- Do not declare success based only on a successful build.
