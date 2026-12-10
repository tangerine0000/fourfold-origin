---
type: architecture
title: "Architecture Overview"
purpose: "Describe the layered DAG, module responsibilities, and verification gates for Tứ Linh Quy Nguyên"
status: active
applies_to: [".arch-rules.json", "src/**"]
---

# Architecture Overview

`Tứ Linh Quy Nguyên` separates deterministic card-game rules from 2D Canvas VFX and mobile-first React presentation through a strict four-layer dependency DAG enforced by `.arch-rules.json`.

## Dependency Layers (`src/`)

```text
  L3: App Root       (src/App.tsx, src/main.tsx)
        │
        ▼
  L2: UI Components  (src/components/**, src/styles/**)
        │
        ▼
  L1: VFX Overlay    (src/vfx/**)
        │
        ▼
  L0: Core & Utils   (src/engine/**, src/utils/**)
```

- **L0 (`src/engine/`, `src/utils/`):** Pure TypeScript 108-card rule engine, bot AI, seeded RNG, and graceful `navigator.vibrate` haptics wrapper. Zero framework or DOM coupling inside `src/engine/`.
- **L1 (`src/vfx/`):** `VFXManager` and modular `IVFXEffect` modules powered by `tabletop-ui/vfx2d` (`Shockwave`, `EnergyBeam`, `Particle`) using CSS-resolved suit colors.
- **L2 (`src/components/`, `src/styles/`):** Responsive `100dvh` portrait table, 5:7 SVG Gạch Bông cards, and `tabletop-ui/react` primitives styled via Tailwind CSS v4 + `tabletop-ui` tokens.
- **L3 (`src/App.tsx`, `src/main.tsx`):** Application root, stylesheet layer order, and `ErrorBoundary`.

## Related Decisions
- [D-engine-purity](../decisions/D-engine-purity.md)
- [D-design-system](../decisions/D-design-system.md)
- [D-agent-boundaries](../decisions/D-agent-boundaries.md)
