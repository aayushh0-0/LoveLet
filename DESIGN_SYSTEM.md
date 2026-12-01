# Design System

## Visual Identity: "Romantic Keepsake"
A coquette, romantic, and whimsical aesthetic inspired by vintage stationery and digital scrapbooking.

## Color Palette
- **Butter Cream (Primary Base - 60%):** `#FFFDD0` (or similar warm off-white). Used for backgrounds, envelopes, and paper textures.
- **Forest Green (Secondary - 30%):** `#2D5A27`. Used for typography, floral borders, and accents.
- **Hot Pink (Accent - 10%):** `#FF3EA5`. Used for call-to-actions, highlights, hearts, and wax seals.

## Typography
*Note: Font licensing to be verified in Phase 1. Fallbacks provided.*

- **Script/Decorative (Headings/Letters):**
    - `Giggles`, `Mischief`, `Fairy Dust`, `Magic Marker`.
    - *Fallback:* 'Dancing Script', 'Pacifico', cursive.
- **Playful/Display:**
    - `Sprout`, `Dreamscape`, `Lucky Charm`, `Cloud Nine`.
    - *Fallback:* 'Quicksand', 'Bubblegum Sans', display.
- **Body Text:**
    - Clean Serif for a "printed" look: 'EB Garamond' or 'Playfair Display'.

## Animation Principles
1.  **Tactile Interactions:** Envelope opening should feel physical, using GSAP for z-axis layering and paper-fold effects.
2.  **Soft Transitions:** Page flips or slides should be fluid, not jarring (Framer Motion).
3.  **Environmental Whimsy:** Particle systems for falling petals, leaves, or snow.
4.  **Floating Elements:** Stickers and decorations should have a subtle "floating" or "breathing" animation.

## Components
- **The Envelope:** Animated SVG/HTML structure with opening flap and letter extraction.
- **Wax Seal:** Interactive button used for "Opening" or "Sealing" cards.
- **Floral Borders:** SVG-based decorative frames that can animate in.
- **Postage Stamps:** Playful UI elements for branding/metadata.

## Responsive Design
- **Mobile First:** The recipient experience is highly likely to be viewed on mobile via chat apps (WhatsApp, iMessage).
- **Editor:** Optimized for desktop/tablet but usable on mobile for quick edits.
- **Scaling:** Use `rem` and `em` for typography to maintain proportions across screen sizes.
