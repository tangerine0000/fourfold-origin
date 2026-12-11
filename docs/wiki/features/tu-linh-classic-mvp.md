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
- **State Machine (`src/engine/game.ts`, `rules.ts`, `roster.ts`, `types.ts`):** Pure TypeScript engine (`mode: 'classic'`) with turn advancement, draw-and-play or `passTurn` (`pendingDrawnCardId`), optional default-on **Cộng dồn (`+2`/`+4`)** stacking (`stackingEnabled`, `pendingDrawCount`: `+2` stacks on `+2`, `+4` stacks on `+2`/`+4`, matching-suit `+2` stacks on `+4`, drawing applies `stack_penalty`), suit choice, and *Độ Kiếp!* (2-card pre-callout + 1-card catch window, 2-player chained-turn safeguard, *Độ Kiếp Thất Bại* `+2` penalty) / *Viên Mãn* win resolution
- **Bot AI (`src/engine/bot.ts`):** Client-side opponent play (preferring `+2` before `+4` when counter-stacking) and delayed (`2400ms`) catch reaction window when a player sits vulnerable at `1` card (paused whenever a UI modal is open)

## Table UX & Visual Feedback
- **Lobby Screen (`LobbyScreen.tsx`, `AvatarPickerModal.tsx`, `profilePrefs.ts`, `rulePrefs.ts`):** Pre-match *Sảnh Chờ* where players customize their display name & character avatar (quick-pick or all `36` avatars by category with automatic bot deduplication), choose seat count (`2–6`), toggle **Luật cộng dồn (+2 / +4)** (default enabled), configure audio/haptics/theme (`themePrefs.ts`), and start randomized `createGame` matches; player count and stacking rule are locked during an active match and adjustable only from the lobby
- **Outer-Corner Table (`PlayTable.tsx`, `OpponentSeat.tsx`):** Opponents sit at outer edges/corners displaying up to `10` visual mini face-down cards (`.tl-opp-card`, plus `+{N}` badge above `10`), an active-turn rotating halo (`.tl-turn-vfx`), and avatar-scoped skip seals
- **Visual-Only Center Hub (`PlayTable.tsx`, `OrbitBeastRing.tsx`, `OrbitBeastGlyphs.tsx`):** Uses a Spirit Beast emblem medallion paired inline with `.tl-stack-badge` (`Cộng dồn +N` when `pendingDrawCount > 0`), twin active-suit unified top-down 2D Gạch Bông orbiting Spirit Beasts (multi-coil *Hoàng Long*, 3-tier *Hỏa Phụng*, festive *Múa Lân*, and *Kim Quy*) rotating smoothly 360° along the play direction (`scaleX: 1 | -1`), and a central direction badge; allows voluntary draw on the human player's turn even when holding playable cards, highlights the Draw Pile crimson when facing a stack penalty, and pulses with sonar rings, downward arrow prompt, and `drawPromptEffect` when the human has no playable cards (`needsHumanDraw`)
- **Hand & Contextual Controls (`PlayerHand.tsx`, `hand.css`):** 3-tier dynamic card overlap density (`normal`, `compact`, `crowded`) with left/right scroll navigation buttons, vertical-wheel horizontal scrolling, auto-scroll to newly drawn cards, `"Độ Kiếp!"` at `2` cards (when holding a playable card) or when vulnerable at `1` card, `"Bắt Độ Kiếp · {tên}"` when an opponent drops to `1` card without calling it, `"Nhận phạt +N lá"` when facing a draw stack, `"Rút lá bài"` when no playable cards exist (`needsHumanDraw`), plus `"Bỏ lượt"` (`passTurn`) after drawing a playable card

## Verification
- Full pipeline: `npm run verify` (`typecheck`, `test`, `lint:ds`, `check:docs`, `check:modularity`, `check:arch`, `build`)

## Related Docs
- [UI, Cards & Table Layout](../modules/ui.md)
- [VFX & Haptics](../modules/vfx.md)
- [D-engine-purity](../decisions/D-engine-purity.md)
