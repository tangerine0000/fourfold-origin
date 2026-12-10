# Clean Architecture & Purity Rules (`Tứ Linh Quy Nguyên`)

These rules reinforce `.arch-rules.json` and `.modularity.json`.

## 1. Strict Layered DAG (`src/`)
Dependencies may only flow downward (`higher layer -> same or lower layer`):

- **Layer 0 — Pure Core & Utilities:** `src/engine/**`, `src/utils/**`
  - `src/engine/**` is 100% framework-agnostic pure TypeScript (deterministic seeded RNG, immutable/pure state transitions, rule hooks).
  - **Zero coupling:** `src/engine/**` must NEVER import `react`, `react-dom`, `framer-motion`, `tabletop-ui*`, DOM globals (`window`, `document`), or anything from `src/vfx/`, `src/components/`, `src/App.tsx`, or `src/main.tsx`.
- **Layer 1 — VFX Overlay:** `src/vfx/**`
  - May import Layer 0 (`engine/`, `utils/`) and `tabletop-ui/vfx2d`.
  - Resolves theme/suit colors dynamically from CSS custom properties (`getComputedStyle`) — no hardcoded `#hex` palette duplication.
- **Layer 2 — UI Components:** `src/components/**`
  - May import Layer 0–1, `react`, `framer-motion`, and `tabletop-ui/react` / `tabletop-ui/assets` / `tabletop-ui/audio`.
  - Must comply with `tabletop-ui-lint` (no raw colors, no off-scale `font-size`, no inline `style="..."`).
- **Layer 3 — App Root:** `src/App.tsx`, `src/main.tsx`
  - Composes CSS stylesheets, `ErrorBoundary`, and top-level game screen state.

## 2. Modularity Ceilings
- Maximum **500 lines** per `.ts`, `.tsx`, or `.css` file under `src/`.
- Split oversized modules into cohesive sibling files; verify via `npm run check:modularity` and `npm run check:arch`.
- Reference architectural invariants in `@docs/wiki/decisions/D-engine-purity.md` and `@docs/wiki/architecture/overview.md`.
