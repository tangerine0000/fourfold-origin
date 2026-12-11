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
- `src/components/LobbyScreen.tsx` & `AvatarPickerModal.tsx` (`profilePrefs.ts`, `rulePrefs.ts`, `themePrefs.ts`): Pre-game *Sảnh Chờ* for customizing player display name & avatar (quick-pick + full 36-avatar tabbed modal), selecting `2–6` players with live seat roster preview, toggling **Luật cộng dồn (+2 / +4)**, audio/haptics toggles, and `localStorage`-persisted theme/rule/profile selection before starting randomized matches
- `src/components/Card.tsx` & `CardIcons.tsx`: 2D `5:7` Gạch Bông SVG cards across 4 Tứ Linh suits (`long`, `phung`, `lan`, `quy`) featuring detailed woodblock-style Spirit Beast illustrations (`BeastSilhouette` & `SuitIcon` for Dragon, Phoenix, Qilin, and Spirit Turtle), high-contrast ringed digits, plus Wilds (*Hoán Khí*, *Linh Bạo*) and symmetrical tile card back scaled responsively (`--card-w-md`, `--card-w-hand`) with desktop typography scaling
- `src/components/GameTable.tsx` & `PlayTable.tsx` (`OrbitBeastRing.tsx`, `OrbitBeastGlyphs.tsx`, `gameFeedback.ts`, `GameModals.tsx`, `WildSuitPicker.tsx`, `CardGalleryModal.tsx`): `100dvh` zero-scroll portrait, landscape, & desktop layout with visual-only center playfield, glowing active-suit Spirit Beast emblem medallion (`.tl-suit-emblem`) paired inline with `.tl-stack-badge` (`Cộng dồn +N`), twin active-suit unified top-down 2D Gạch Bông Spirit Beasts (`OrbitBeastGlyphs` — multi-coil Hoàng Long, 3-tier Hỏa Phụng, festive Múa Lân, and Kim Quy — rotating smoothly 360° along the orbit tangent via `OrbitBeastRing` without mid-orbit flipping) + central dual-arrow direction indicator (`scaleX: 1 | -1`), voluntary draw support + crimson stack-penalty / Draw Pile VFX/pointer prompt, paused bot timer during modals, cumulative total display on `WildSuitPicker`, and high-contrast `text-ink` modals (`RulesModal`, `SettingsModal` with read-only stacking status, `VictoryModal`, `CardGalleryModal`, `AvatarPickerModal`)
- `src/components/OpponentSeat.tsx`: Full-bleed outer-corner seating for `2–6` players (`MIN_PLAYERS = 2`, `MAX_PLAYERS = 6`), using `.tl-seat-stack` with larger `.tl-seat-card` character plaques (`size="md"` avatar with avatar-scoped `.tl-skip-seal`), enlarged mini face-down cards (`.tl-opp-hand` with `<= 10` `.tl-opp-card` tiles plus `+{N}` overflow badge if `> 10`), and `.tl-turn-vfx` active-turn halo
- `src/components/PlayerHand.tsx` (`src/styles/hand.css`): Centered human character plaque (`size="md"` avatar, truncated long name) above hand cards featuring 3-tier dynamic overlap density (`normal`, `compact`, `crowded`), left/right scroll buttons, desktop wheel horizontal scroll, auto-scroll to drawn cards, pointer-captured 2-step mobile tap/swipe-up play, active-turn halo/edge glow, and floating `"Độ Kiếp!"` / `"Bắt Độ Kiếp"` / `"Nhận phạt +N lá"` / `"Rút lá bài"` / `"Bỏ lượt"` CTAs docked above `.tl-hand-wrap`
- `src/styles/`: Ordered cascade in `app.css` (`tokens.css` -> `cards.css` -> `table.css` -> `hand.css` -> `effects.css` -> `lobby.css` -> `responsive.css`), avoiding raw colors outside `tokens.css`

## Does Not Cover
- Pure TypeScript rules and Bot AI (`src/engine/`)
- Canvas 2D effect renderers (`src/vfx/`)

## Code
- Components: `src/components/LobbyScreen.tsx`, `src/components/AvatarPickerModal.tsx`, `src/components/Card.tsx`, `src/components/CardIcons.tsx`, `src/components/CardGalleryModal.tsx`, `src/components/GameModals.tsx`, `src/components/GameTable.tsx`, `src/components/PlayTable.tsx`, `src/components/OrbitBeastRing.tsx`, `src/components/OrbitBeastGlyphs.tsx`, `src/components/OpponentSeat.tsx`, `src/components/PlayerHand.tsx`, `src/components/TopBar.tsx`, `src/components/WildSuitPicker.tsx`, `src/components/gameFeedback.ts`, `src/components/profilePrefs.ts`, `src/components/rulePrefs.ts`, `src/components/themePrefs.ts`, `src/components/useTableFeedback.ts`
- Styles: `src/styles/app.css`, `src/styles/tokens.css`, `src/styles/cards.css`, `src/styles/table.css`, `src/styles/hand.css`, `src/styles/effects.css`, `src/styles/lobby.css`, `src/styles/responsive.css`
- Scoped check: `npm run typecheck && npm run lint:ds && npm run check:arch && npm run check:modularity`

## Related Decisions
- [D-design-system](../decisions/D-design-system.md)
- [VFX & Haptics](vfx.md)
