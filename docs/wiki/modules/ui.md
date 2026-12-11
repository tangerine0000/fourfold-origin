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
- `src/components/LobbyScreen.tsx` & `AvatarPickerModal.tsx` (`profilePrefs.ts`, `rulePrefs.ts`, `themePrefs.ts`): 3-tab *Sảnh Chờ* (`Tạo phòng`, `Vào phòng`, `Chơi với Máy`) supporting online room creation, `?room=CODE` invite code joining, offline `2–6` player bot games, **Luật cộng dồn (+2 / +4)** toggle, audio/haptics toggles, and `localStorage`-persisted profile/rule/theme preferences
- `src/components/WaitingRoom.tsx`, `TeaTableScene.tsx` & `InviteCopyRow.tsx`: *Trà đá vỉa hè* circular waiting room displaying `2–6` seat stools, guest `Sẵn sàng` toggles with animated tea glasses, `?room=CODE` invite link copy control, live **Luật cộng dồn (+2 / +4)** configuration for host, live avatar switching, and host `+ Thêm Máy` / `− Bớt Máy` / `Bắt Đầu Ván Đấu` actions
- `src/components/Card.tsx` & `CardIcons.tsx`: 2D `5:7` Gạch Bông SVG cards across 4 Tứ Linh suits (`long`, `phung`, `lan`, `quy`) featuring detailed woodblock-style Spirit Beast illustrations (`BeastSilhouette` & `SuitIcon` for Dragon, Phoenix, Qilin, and Spirit Turtle), high-contrast ringed digits, plus Wilds (*Hoán Khí*, *Linh Bạo*) and symmetrical tile card back scaled responsively (`--card-w-md`, `--card-w-hand`) with desktop typography scaling
- `src/components/GameTable.tsx`, `useGameController.ts`, `useOfflineMatch.ts`, `tableAdapter.ts`, `PlayTable.tsx` (`OrbitBeastRing.tsx`, `OrbitBeastGlyphs.tsx`, `gameFeedback.ts`, `GameModals.tsx`, `WildSuitPicker.tsx`, `CardGalleryModal.tsx`): Unified offline & online `100dvh` zero-scroll tabletop (`TableViewModel`), clockwise seat rotation around the local player, room code & turn countdown pills in `TopBar`, online `.tl-conn-banner` reconnect/leave status banner, glowing active-suit Spirit Beast emblem medallion paired inline with `.tl-stack-badge` (`Cộng dồn +N`), orbiting Spirit Beasts, voluntary draw + crimson stack-penalty / Draw Pile VFX/pointer prompt, cumulative total display on `WildSuitPicker`, and high-contrast `text-ink` modals with scrollable bodies and sticky `.tl-modal-footer` dismiss actions (`RulesModal`, `SettingsModal` with read-only stacking status, `VictoryModal`, `CardGalleryModal`, `AvatarPickerModal`)
- `src/components/OpponentSeat.tsx`: Full-bleed outer-corner seating for `2–6` players (`MIN_PLAYERS = 2`, `MAX_PLAYERS = 6`), using `.tl-seat-stack` with larger `.tl-seat-card` character plaques (`size="md"` avatar with avatar-scoped `.tl-skip-seal`, exact numeric card-count badge next to truncated name), offline connection indicator (`Mất kết nối`), mini face-down cards (`.tl-opp-hand` capped at `8` tiles plus `…` indicator if `> 8`), and `.tl-turn-vfx` active-turn halo
- `src/components/PlayerHand.tsx` (`src/styles/hand.css`): Centered local player plaque (`size="md"` avatar, truncated long name) above hand cards featuring 3-tier dynamic overlap density (`normal`, `compact` at 6+ cards, `crowded` at 11+ cards), non-overlapping side flex scroll buttons when overflowing, desktop wheel horizontal scroll, auto-scroll to drawn cards, pointer-captured 2-step mobile tap/swipe-up play, active-turn halo/edge glow, and floating `"Độ Kiếp!"` / `"Bắt Độ Kiếp"` / `"Nhận phạt +N lá"` / `"Rút lá bài"` / `"Bỏ lượt"` CTAs docked above `.tl-hand-wrap`
- `src/styles/`: Ordered cascade in `app.css` (`tokens.css` -> `cards.css` -> `table.css` -> `hand.css` -> `effects.css` -> `lobby.css` -> `waiting-room.css` -> `responsive.css`), avoiding raw colors outside `tokens.css`

## Does Not Cover
- Pure TypeScript rules and Bot AI (`src/engine/`)
- Wire protocol projection (`src/protocol/`), WebSocket client (`src/net/`), and Node server (`server/`)
- Canvas 2D effect renderers (`src/vfx/`)

## Code
- Components: `src/components/LobbyScreen.tsx`, `src/components/WaitingRoom.tsx`, `src/components/TeaTableScene.tsx`, `src/components/InviteCopyRow.tsx`, `src/components/AvatarPickerModal.tsx`, `src/components/Card.tsx`, `src/components/CardIcons.tsx`, `src/components/CardGalleryModal.tsx`, `src/components/GameModals.tsx`, `src/components/GameTable.tsx`, `src/components/useGameController.ts`, `src/components/useOfflineMatch.ts`, `src/components/tableAdapter.ts`, `src/components/PlayTable.tsx`, `src/components/OrbitBeastRing.tsx`, `src/components/OrbitBeastGlyphs.tsx`, `src/components/OpponentSeat.tsx`, `src/components/PlayerHand.tsx`, `src/components/TopBar.tsx`, `src/components/WildSuitPicker.tsx`, `src/components/gameFeedback.ts`, `src/components/profilePrefs.ts`, `src/components/rulePrefs.ts`, `src/components/themePrefs.ts`, `src/components/useTableFeedback.ts`
- Styles: `src/styles/app.css`, `src/styles/tokens.css`, `src/styles/cards.css`, `src/styles/table.css`, `src/styles/hand.css`, `src/styles/effects.css`, `src/styles/lobby.css`, `src/styles/waiting-room.css`, `src/styles/responsive.css`
- Scoped check: `npm run typecheck && npm run lint:ds && npm run check:arch && npm run check:modularity`

## Related Decisions
- [D-design-system](../decisions/D-design-system.md)
- [D-online-multiplayer](../decisions/D-online-multiplayer.md)
- [VFX & Haptics](vfx.md)
