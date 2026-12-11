---
type: module
title: "Online Multiplayer, Protocol & Server (src/protocol, src/net, server)"
purpose: "Authoritative Node WebSocket server, Layer 0 wire protocol with fog-of-war projection, and Layer 1 client session hook"
status: active
applies_to: ["src/protocol/**", "src/net/**", "server/**", "Dockerfile"]
---

# Online Multiplayer, Protocol & Server (`src/protocol`, `src/net`, `server`)

Implements authoritative multiplayer rooms for `Tứ Linh Quy Nguyên` on top of the pure TypeScript `src/engine/` rule state machine.

## Covers
- **Layer 0 Wire Protocol (`src/protocol/`):** `types.ts` (`ClientMessage`, `ServerMessage`, `PublicRoomView`, `PublicMatchView`, `PublicSeatView`, `isValidRoomCode`) and `projection.ts` (`projectMatchForPlayer`, `allGuestsReady`, `parseClientMessage`)
- **Authoritative Server (`server/`):**
  - `clock.ts`: `Clock` seam (`RealClock` for production, `ManualClock` for deterministic tests)
  - `registry.ts`: `LobbyRegistry` (`6`-character invite codes, `MAX_ACTIVE_ROOMS` cap, `.env` loader)
  - `room.ts`, `roomWaiting.ts`, `roomEngine.ts`, `roomSeats.ts`, `roomTimers.ts`: `RoomActor` lifecycle (`minPlayers = 2`), host migration, readiness gate + reset on seat change, disconnected seat pruning on match start/rematch, session-token reconnect (resetting `botStreak`), `lastEvents` emitted only on match transitions, `30s` disconnect grace to `autoBot`, `45s` human turn timeout, `60s` empty-room cleanup, and bot pacing
  - `httpServer.ts` & `index.ts`: Node HTTP + `ws` router (`/healthz`, `/api/config`, `/api/metrics`, `/api/rooms`, `/ws?create=1`, `/ws?room=CODE`, gzip static `dist/` serving)
- **Layer 1 Client Hook (`src/net/`):** `useRoomSession.ts`, `roomHttp.ts`, `roomStorage.ts` (invite URL sync, tab-scoped `sessionStorage` token recovery, exponential reconnect backoff, manual retry)
- **Container Build (`Dockerfile`, `.dockerignore`):** 2-stage Node 22 container bundling `dist/` and `dist-server/index.js`

## Does Not Cover
- Pure card rules and Bot AI (`src/engine/`)
- React Lobby, Waiting Room, and Table presentation (`src/components/`)

## Code
- Protocol: `src/protocol/types.ts`, `src/protocol/projection.ts`, `src/protocol/index.ts`, `src/protocol/__tests__/projection.test.ts`
- Client Net: `src/net/useRoomSession.ts`, `src/net/roomHttp.ts`, `src/net/roomStorage.ts`, `src/net/index.ts`
- Server: `server/index.ts`, `server/httpServer.ts`, `server/registry.ts`, `server/room.ts`, `server/roomWaiting.ts`, `server/roomEngine.ts`, `server/roomSeats.ts`, `server/roomTimers.ts`, `server/clock.ts`, `server/__tests__/multiplayer.test.ts`
- Scoped check: `npm run typecheck && npm test && npm run check:arch && npm run check:modularity && npm run build`

## Related Decisions
- [D-online-multiplayer](../decisions/D-online-multiplayer.md)
- [D-engine-purity](../decisions/D-engine-purity.md)
