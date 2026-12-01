# Aesthetic Letters — Landing Page Asset Pack

This pack is a **developer-ready visual foundation**, not a finished website.
It includes the supplied landing-page reference, reusable SVG decorations,
design tokens, texture assets, template preview placeholders, and a Claude Code
implementation brief.

## Start here
1. Open `reference/landing-page-reference.png` and use it as the primary visual target.
2. Read `prompts/CLAUDE_LANDING_PAGE_IMPLEMENTATION.md`.
3. Copy the relevant files from `assets/` and `styles/` into the existing React/Vite project.
4. Ask Claude to inspect the current project before changing it.

## Visual direction
- Butter cream: `#FFF6D0`
- Forest green: `#2D5A27`
- Hot pink: `#FF3EA5` (accent only)
- Parchment: `#F5E9D5`
- Sage: `#D8E3D1`
- Antique gold: `#C9A86A`

## Fonts
Use locally installed/project-loaded fonts only when their licences are confirmed.
Recommended free/open options:
- EB Garamond (headings)
- Quicksand (body/UI)
- Dancing Script (handwritten accents)

Do not download or bundle fonts from unverified sources. The CSS uses safe fallbacks.

## Important
The SVGs are editable vector decorations. They are not raster cut-outs.
The supplied screenshot is a visual reference and must **not** be used as the live
hero background, because it contains text and navigation that need to remain
real HTML for responsiveness and accessibility.

The reference has a detailed photographic still-life background. If you want
pixel-level similarity, create or license a clean background photograph with
no text, no buttons, and no navigation, then use HTML for all interface content.
