# Template-first Bouquet Studio archive

This folder preserves the LoveLet template-first Bouquet Studio before it was replaced by the Pick Your Blooms maker.

- Git commit at archive time: `79e68b47660250e4b3d36f382ace49dbc66c9479`
- Branch: `feat/bouquet-studio`
- Archive created: 2026-12-31
- Files were copied with original relative paths, including uncommitted and untracked bouquet work.

## What was copied

- The entire untracked tree `frontend/src/features/` (Bouquet Studio pages, components, store, templates, reveal, styles, and tests).
- Shared files that Bouquet Studio also changed:
  - `frontend/src/components/layout/Layout.tsx`
  - `frontend/src/pages/Gallery.tsx`
  - `frontend/src/router.tsx`
  - `frontend/package.json`
  - `package-lock.json`

`FILELIST.txt` lists every archived path.

## How to restore

From the repository root:

```bash
# Restore the bouquet feature tree
rm -rf frontend/src/features
mkdir -p frontend/src
cp -R _local_archive/bouquet-studio-template-first/frontend/src/features frontend/src/features

# Restore shared files that Bouquet Studio used
cp _local_archive/bouquet-studio-template-first/frontend/src/components/layout/Layout.tsx frontend/src/components/layout/Layout.tsx
cp _local_archive/bouquet-studio-template-first/frontend/src/pages/Gallery.tsx frontend/src/pages/Gallery.tsx
cp _local_archive/bouquet-studio-template-first/frontend/src/router.tsx frontend/src/router.tsx
cp _local_archive/bouquet-studio-template-first/frontend/package.json frontend/package.json
cp _local_archive/bouquet-studio-template-first/package-lock.json package-lock.json

# Reinstall if package files were restored
npm install
```

After restore, Bouquet Studio routes are `/bouquet`, `/bouquet/studio`, `/bouquet/studio/:templateId`, `/bouquet/legacy`, and `/bouquet/reveal`. The draft persist key is `lovelet-bouquet-draft-v1`.

If you restore only the feature tree and leave later shared-file edits in place, also re-add the Bouquet Studio routes in `frontend/src/router.tsx`, the garden/studio layout rules in `Layout.tsx`, and the Gallery bouquet card import.

This archive is local only. `_local_archive/` is gitignored and excluded from TypeScript, tests, lint, Tailwind scanning, and the production build.
