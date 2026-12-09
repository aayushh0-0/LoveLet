# Aesthetic Letters — Drag & Drop Elements Pack

16 individual transparent PNG assets for decorating letters in Aesthetic Letters.

## Categories
- `teddies/` — four cute teddy illustrations
- `botanical/` — rose bouquet, eucalyptus, cherry blossoms and baby's breath
- `stamps_seals/` — two vintage postage stamps and two wax seals
- `decorations/` — burgundy bow, lace bow, butterfly and floral washi tape
- `manifest.json` — asset names, file paths and pixel dimensions

## Recommended editor integration
Treat each PNG as an independent decorative object on the letter canvas. Keep each object's state separate:
- `assetId`
- `x` and `y` position
- `width` and `height`
- `rotation`
- `zIndex`
- optional `locked` state

Preserve aspect ratio by default. Support pointer/touch dragging, corner resize handles, rotation, duplicate, delete, bring forward, send backward, and lock/unlock. Keep decorative objects separate from the stationery background and editable letter text. Clamp objects to the page boundaries, and provide keyboard-accessible controls as well as pointer controls.

## Notes
These are transparent PNGs, not a ready-made drag-and-drop editor. Your application must implement the interaction and persist each placed object's position and dimensions with the letter draft.
