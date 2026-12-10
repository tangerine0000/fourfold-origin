---
id: D-engine-purity
type: decision
title: "Pure Framework-Agnostic Rule Engine & Mode Hooks"
purpose: "Enforce zero React/DOM coupling in src/engine and require classic + extensible mode hooks"
status: accepted
standing: fixed
date: 2026-12-09
applies_to: ["src/engine/**", ".arch-rules.json"]
---

# Pure Framework-Agnostic Rule Engine & Mode Hooks

## Rule (TL;DR)
- `src/engine/**` is Layer 0 pure TypeScript with **zero** imports from `react`, `react-dom`, `framer-motion`, `tabletop-ui*`, `src/vfx/`, `src/components/`, or DOM/browser globals.
- All randomness must flow through explicit injected/seeded RNG functions (`createSeededRng`) so matches and unit tests are 100% deterministic.
- Design state transitions with an explicit `mode: "classic"` flag and modular `RuleModeHooks` so `'tu-linh-skills'` can plug in later without refactoring UI loops.

## Context
Separating game rules and Bot AI from React rendering and Canvas 2D VFX lets us run deterministic headless tests in Vitest, simulate hundreds of bot matches cleanly, and swap or extend game modes without rewriting UI components.

## Decision
1. Enforce Layer 0 zero-coupling in `.arch-rules.json` (`verify-arch` fails if `src/engine/` imports UI/VFX/framework packages).
2. Model `GameState`, `Card`, `GameEvent`, and `RuleModeHooks` as plain serializable TypeScript structures.
3. Require deterministic Vitest unit coverage for deck construction, action resolution, wild suit selection, and *Độ Kiếp!* penalty logic.

## Trade-off accepted
UI components and VFX listeners consume emitted `GameEvent` snapshots rather than mutating engine state or reading animation timers inside rule resolution.

## Impossibilities & Consequences
- `src/engine/` cannot call `Math.random()` implicitly when deterministic seeding is expected, nor access `window`, `document`, or `navigator.vibrate`.
- UI layout changes cannot alter core rule outcomes.

## Revisit when
- Online multiplayer requires extracting `src/engine/` into a shared workspace package consumed by an authoritative server.
