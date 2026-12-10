---
type: feature
title: "Tứ Linh Quy Nguyên — Classic 108-Card MVP"
purpose: "End-to-end playable 2-6 player offline Vietnamese card game featuring Tứ Linh suits, Gạch Bông UI, and 60fps VFX"
status: active
applies_to: ["src/engine/**", "src/components/**", "src/vfx/**"]
---

# Tứ Linh Quy Nguyên — Classic 108-Card MVP

Playable offline match supporting `2–6` total players (`1` human + `1–5` bots, default `4`) using a `108`-card classic deck themed around **Long · Lân · Quy · Phụng**.

## Rules & Mechanics Implemented
- **Deck (`src/engine/deck.ts`):** `108` cards — per suit: one `0`, two each of `1–9`, two each of *Định Thân* (`skip`), *Đảo Cực* (`reverse`), *Song Chưởng* (`draw2`), plus four *Hoán Khí* (`wild`) and four *Linh Bạo* (`wild4`)
- **State Machine (`src/engine/game.ts`, `rules.ts`, `types.ts`):** Pure TypeScript engine (`mode: 'classic'`) with turn advancement, draw/pass handling, special-card penalties, suit choice, and *Độ Kiếp!* / *Độ Kiếp Thất Bại* (`+2` penalty) / *Viên Mãn* win resolution
- **Bot AI (`src/engine/bot.ts`):** Client-side opponent play and delayed (`2400ms`) catch reaction window when the human sits vulnerable at `1` card

## Table UX & Visual Feedback
- **Outer-Corner Table (`PlayTable.tsx`, `OpponentSeat.tsx`):** Opponents sit at outer edges/corners displaying up to `10` visual mini face-down cards (`.tl-opp-card`, plus `+{N}` badge above `10`) and an active-turn rotating halo (`.tl-turn-vfx` + `turnEffect`)
- **Visual-Only Center Hub (`PlayTable.tsx`):** Uses a Spirit Beast emblem medallion and dual orbital + central arrow rings (`scaleX: 1 | -1`) instead of verbose text labels (`"Rút"`, `"Bài đánh"`, `"Chiều thuận"`, or suit names); pulses with sonar rings, downward arrow prompt, and `drawPromptEffect` when the human must draw
- **Hand & Contextual Độ Kiếp (`PlayerHand.tsx`):** Shows `"Độ Kiếp!"` only above the player's hand when they have `1` card left and haven't called it yet

## Verification
- Full pipeline: `npm run verify` (`typecheck`, `test`, `lint:ds`, `check:docs`, `check:modularity`, `check:arch`, `build`)

## Related Docs
- [UI, Cards & Table Layout](../modules/ui.md)
- [VFX & Haptics](../modules/vfx.md)
- [D-engine-purity](../decisions/D-engine-purity.md)
