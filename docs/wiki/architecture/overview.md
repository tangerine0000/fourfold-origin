---
type: architecture
title: "Architecture Overview"
purpose: "Describe the layered DAG, module responsibilities, and verification gates for Tứ Linh Quy Nguyên"
status: active
applies_to: [".arch-rules.json", "src/**"]
---

# Architecture Overview

`Tứ Linh Quy Nguyên` separates deterministic card-game rules from 2D Canvas VFX and mobile-first React presentation through a strict four-layer dependency DAG enforced by `.arch-rules.json`.

## Dependency Layers (`src/` & `server/`)

```text
  L3: App Root       (src/App.tsx, src/main.tsx)
        │
        ▼
  L2: UI Components  (src/components/**, src/styles/**)
        │
        ▼
  L1: VFX & Net      (src/vfx/**, src/net/**)
        │
        ▼
  L0: Core & Proto   (src/engine/**, src/protocol/**, src/utils/**)
```

- **L0 (`src/engine/`, `src/protocol/`, `src/utils/`):** Pure TypeScript 108-card rule engine, bot AI, seeded RNG, fog-of-war wire protocol (`ClientMessage`, `ServerMessage`, `PublicRoomView`), and safe `navigator.vibrate` haptics wrapper. Zero React/DOM/WebSocket coupling inside `src/engine/` and `src/protocol/`.
- **L1 (`src/vfx/`, `src/net/`):** `VFXManager` Canvas 2D effects (`tabletop-ui/vfx2d`) plus `useRoomSession` WebSocket client hook with `?room=CODE` invite URL sync and session-token reconnect.
- **L2 (`src/components/`, `src/styles/`):** Responsive `100dvh` portrait table, 5:7 SVG Gạch Bông cards, 3-tab Lobby (`Tạo phòng` / `Vào phòng` / `Chơi với Máy`), and *Trà đá vỉa hè* Waiting Room via `tabletop-ui/react`.
- **L3 (`src/App.tsx`, `src/main.tsx`) & Server (`server/`):** Application root, stylesheet layer order, `ErrorBoundary`, and the standalone Node.js 22 + `ws` authoritative room server reusing `src/engine/` and `src/protocol/`.

## Related Decisions
- [D-engine-purity](../decisions/D-engine-purity.md)
- [D-online-multiplayer](../decisions/D-online-multiplayer.md)
- [D-design-system](../decisions/D-design-system.md)
- [D-agent-boundaries](../decisions/D-agent-boundaries.md)
