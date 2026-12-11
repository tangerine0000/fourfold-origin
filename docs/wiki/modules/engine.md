---
type: module
title: "Rule Engine (src/engine)"
purpose: "Pure TypeScript 108-card state machine, deterministic deck/RNG, mode hooks, and bot AI"
status: active
applies_to: ["src/engine/**"]
---

# Rule Engine (`src/engine`)

Layer 0 pure TypeScript core owning deck generation, deterministic seeded shuffling, classic 108-card turn transitions, *Độ Kiếp!* callout/penalty logic, and client-side bot decision making.

## Covers
- Classic 108-card deck (`0`×1, `1–9`×2, `skip`/`reverse`/`draw2`×2 per suit; `wild`×4, `wild4`×4)
- Deterministic seeded PRNG (`createSeededRng`, `nextRandom`, `shuffleWithSeed`)
- Seat roster & profile deduplication (`src/engine/roster.ts`: `PLAYER_ROSTER`, `createPlayersForCount` for `2–6` seats)
- Full classic state machine (`createGame`, `playCard`, `chooseWildSuit`, `drawCard`, `passTurn`, `canPassTurn`, `callDoKiep`, `penalizeMissedDoKiep`) plus default-on **Cộng dồn (`+2`/`+4`)** stacking (`stackingEnabled`, `pendingDrawCount`, `draw_stacked`, `stack_penalty`)
- `GameMode` (`"classic"` | `"tu-linh-skills"`) and modular `RuleModeHooks`
- Client-side Bot AI (`chooseBotMove`, `choosePreferredSuit`, `simulateGame` with `maxStack` & `stackChains` tracking)

## Does Not Cover
- React state/rendering (`src/components/`)
- Canvas 2D VFX or sound/haptic feedback (`src/vfx/`, `src/utils/`)

## Code
- Source: `src/engine/types.ts`, `src/engine/deck.ts`, `src/engine/roster.ts`, `src/engine/rules.ts`, `src/engine/game.ts`, `src/engine/bot.ts`, `src/engine/index.ts`
- Tests: `src/engine/__tests__/deck.test.ts`, `src/engine/__tests__/game.test.ts`, `src/engine/__tests__/stacking.test.ts`, `src/engine/__tests__/bot.test.ts`
- Scoped check: `npm test && npm run check:arch`

## Related Decisions
- [D-engine-purity](../decisions/D-engine-purity.md)
