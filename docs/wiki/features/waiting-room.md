---
type: feature
title: "Multiplayer Lobby & Trà Đá Vỉa Hè Waiting Room"
purpose: "Three-tab Create/Join/Offline lobby, invite-code waiting room with circular tea table, guest readiness gate, and host bot controls"
status: active
applies_to: ["src/components/LobbyScreen.tsx", "src/components/WaitingRoom.tsx", "src/components/TeaTableScene.tsx", "src/components/InviteCopyRow.tsx"]
---

# Multiplayer Lobby & *Trà Đá Vỉa Hè* Waiting Room

Brings `monopoly-mayhem`-style online room creation, invite-code joining, and pre-game waiting-room staging to `Tứ Linh Quy Nguyên` while preserving zero-server offline play.

## Lobby (`LobbyScreen.tsx`)
- **Three Roving Tabs:**
  - `Tạo phòng`: Select `2–6` seats and open `/ws?create=1` as host.
  - `Vào phòng`: Enter an uppercase room code (auto-prefilled and selected when arriving via `?room=CODE`), validated against `GET /api/rooms/:code` before opening `/ws?room=CODE`.
  - `Chơi với Máy`: Instant offline match with `2–6` players and live bot roster preview, available even when no backend server is reachable.
- **Shared Profile & Preferences:** Persistent display name, quick/full `36`-avatar selector, audio SFX, haptics, and `Saigon Retro` / `Jade Imperial` theme toggles.

## Waiting Room (`WaitingRoom.tsx`, `TeaTableScene.tsx`, `InviteCopyRow.tsx`)
- **Trà Đá Vỉa Hè Circular Table:** Renders `2–6` Gạch Bông stools around a central tea tray using CSS `data-seats`/`data-seat`/`data-seat-index` attributes (`waiting-room.css`, `tokens.css`), distinguishing empty dashed stools, `Ngoại tuyến`, `Chủ phòng`, `Sẵn sàng` (filled tea glass), `Máy`, and unready `Bạn` seats.
- **Readiness Gate & Reset:** Non-host connected humans toggle `Sẵn sàng / Huỷ sẵn sàng` (`ToggleReady`). Seat joins, departures, reconnects, capacity changes, and bot edits clear guest readiness flags; starting or rematching requires `>= 2` active connected/bot seats and prunes disconnected seats before dealing.
- **Invite Copy Row:** Displays room code + shareable `?room=CODE` link with accessible copy feedback (`role="status"` live region outside button).
- **Host Controls:** Adjust seat count (`ConfigureRoom`), add/remove bot seats (`AddBot` / `RemoveBot`), start match (`StartGame`), and post-match `Rematch` or `ReturnToWaitingRoom`.

## Related Docs
- [D-online-multiplayer](../decisions/D-online-multiplayer.md)
- [Online Multiplayer, Protocol & Server](../modules/multiplayer.md)
- [UI, Cards & Table Layout](../modules/ui.md)
