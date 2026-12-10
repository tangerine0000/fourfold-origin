# Tứ Linh Quy Nguyên (`fourfold-origin`)

Mobile-first Vietnamese card game (**Tứ Linh Tiên Hiệp**: Long · Lân · Quy · Phụng) built on the **Gạch Bông Design System** (`tabletop-ui`) and governed by `agent-workflows`.

## Architecture Layers (`.arch-rules.json`)
Strict DAG — imports may only point to the same or lower layer:
- **L0 (`src/engine/`, `src/utils/`):** Pure TypeScript state machine (`mode: 'classic'` + hooks for `'tu-linh-skills'`), seeded RNG, bot AI, safe haptics wrapper. **Zero coupling** in `src/engine/`: never import React, DOM, Framer Motion, or `tabletop-ui`.
- **L1 (`src/vfx/`):** Canvas 2D + `tabletop-ui/vfx2d` effects (`VFXManager`, `IVFXEffect`), resolving suit colors from CSS variables.
- **L2 (`src/components/`):** React UI, 5:7 SVG cards, `100dvh` zero-scroll mobile portrait table using `tabletop-ui/react`, `tabletop-ui/assets`, `tabletop-ui/audio`, and Tailwind CSS v4 tokens.
- **L3 (`src/App.tsx`, `src/main.tsx`):** Root shell, CSS cascade order, `ErrorBoundary`.

See `@.agents/rules/clean-architecture.md` and `@docs/wiki/architecture/overview.md`.

## Governance & System of Record
- Follow **Outcome-Driven Tiers 0–3** in `@docs/wiki/decisions/D-agent-boundaries.md`.
- Living documentation lives in `docs/wiki/` (cataloged in `@docs/wiki/INDEX.md`). Keep `docs/wiki/` synced when changing contracts, modules, or rules.
- Key architectural decisions: `@docs/wiki/decisions/D-design-system.md`, `@docs/wiki/decisions/D-engine-purity.md`, and `@docs/wiki/architecture/constraints.md`.

## Design System (`DESIGN_SYSTEM.md`)
- Import `tabletop-ui` stylesheets before Tailwind/app styles in `src/styles/app.css`.
- Declare custom suit/card colors **only** in `src/styles/tokens.css`. Never hardcode raw colors, off-scale `font-size`, or inline `style="..."` in components/CSS.
- Keep cards strictly 2D (5:7 aspect ratio, `8px–12px` radius via `--r-sm`).

## Scoped Verification Commands
- Typecheck: `npm run typecheck`
- Unit tests: `npm test`
- Design system lint: `npm run lint:ds`
- Docs wiki check: `npm run check:docs` (regenerate index with `npm run check:docs:sync`)
- Modularity & arch gates: `npm run check:modularity` and `npm run check:arch`
- Full gate: `npm run verify`
