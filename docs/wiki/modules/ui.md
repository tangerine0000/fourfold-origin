---
type: module
title: "UI, Cards & Table Layout (src/components, src/styles)"
purpose: "Layer 2 React mobile-first 100dvh 2-6 player Gạch Bông tabletop, 5:7 SVG cards, and CSS token styling"
status: active
applies_to: ["src/components/**", "src/styles/**"]
---

# UI, Cards & Table Layout (`src/components`, `src/styles`)

Layer 2 presentation built with `tabletop-ui/react`, `tabletop-ui/assets`, Tailwind CSS v4 tokens, and strict design-system governance.

## Covers
- `src/components/Card.tsx` & `CardIcons.tsx`: 2D `5:7` Gạch Bông SVG cards across 4 Tứ Linh suits (`long`, `phung`, `lan`, `quy`) featuring detailed woodblock-style Spirit Beast illustrations (`BeastSilhouette` & `SuitIcon` for Dragon, Phoenix, Qilin, and Spirit Turtle), high-contrast ringed digits, plus Wilds (*Hoán Khí*, *Linh Bạo*) and symmetrical tile card back scaled responsively (`--card-w-md`, `--card-w-hand`) with desktop typography scaling
- `src/components/GameTable.tsx` & `PlayTable.tsx` (`demoMatch.ts`, `CardGalleryModal.tsx`): `100dvh` zero-scroll portrait & desktop layout with visual-only center playfield (no `"Rút"`, `"Bài đánh"`, `"Chiều thuận"`, or suit text captions), glowing active-suit Spirit Beast emblem medallion (`.tl-suit-emblem`), orbital arrows centered directly on `.tl-piles-arena` + central dual-arrow direction indicator (`scaleX: 1 | -1`), Draw Pile VFX + pointer prompt when the human player must draw, guaranteed playable demo action/wild cards on match start (`createDemoMatch`), and a dedicated card gallery modal (`CardGalleryModal`)
- `src/components/OpponentSeat.tsx`: Full-bleed outer-corner seating for `2–6` players (`MIN_PLAYERS = 2`, `MAX_PLAYERS = 6`), using `.tl-seat-stack` with larger `.tl-seat-card` character plaques (`size="md"` avatar, staggered lower on portrait mobile so side names stay untruncated) and enlarged mini face-down cards (`.tl-opp-hand` with `<= 10` `.tl-opp-card` tiles plus `+{N}` overflow badge if `> 10`) positioned directly underneath each character plaque, plus `.tl-turn-vfx` active-turn halo
- `src/components/PlayerHand.tsx`: Centered larger human character plaque (`size="md"` avatar) directly above enlarged horizontally centered/scrollable hand cards with 2-step mobile tap/swipe-up play, active-turn halo/edge glow, and zero-shift contextual `"Độ Kiếp!"` CTA docked above `.tl-hand-wrap` only when the player drops to `1` card without calling it
- `src/styles/`: Ordered cascade in `app.css` (`tokens.css` -> `cards.css` -> `table.css` -> `effects.css`), avoiding raw colors outside `tokens.css`

## Does Not Cover
- Pure TypeScript rules and Bot AI (`src/engine/`)
- Canvas 2D effect renderers (`src/vfx/`)

## Code
- Components: `src/components/Card.tsx`, `src/components/CardIcons.tsx`, `src/components/CardGalleryModal.tsx`, `src/components/GameTable.tsx`, `src/components/PlayTable.tsx`, `src/components/OpponentSeat.tsx`, `src/components/PlayerHand.tsx`, `src/components/demoMatch.ts`
- Styles: `src/styles/app.css`, `src/styles/tokens.css`, `src/styles/cards.css`, `src/styles/table.css`, `src/styles/effects.css`
- Scoped check: `npm run typecheck && npm run lint:ds && npm run check:arch && npm run check:modularity`

## Related Decisions
- [D-design-system](../decisions/D-design-system.md)
- [VFX & Haptics](vfx.md)
