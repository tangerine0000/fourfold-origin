---
id: D-online-multiplayer
type: decision
title: "Authoritative Node WebSocket Multiplayer & Waiting Room"
purpose: "Standardize authoritative server room lifecycle, invite codes, fog-of-war projection, and standard server deployment"
status: accepted
standing: review
date: 2026-12-10
review_by: 2027-06-10
applies_to: ["src/protocol/**", "src/net/**", "server/**", "Dockerfile"]
---

# Authoritative Node WebSocket Multiplayer & Waiting Room

## Rule (TL;DR)
- Run online rooms on a standard, portable **Node.js 22 + `ws` authoritative server** (`server/`) that directly imports pure `src/engine/` rules (`D-engine-purity`) and projects per-recipient `PublicRoomView` snapshots (`src/protocol/`) so opponent hands never leave the server.
- Support room creation via 6-character uppercase invite codes (`ROOM_CODE_ALPHABET`, `/ws?create=1`, `?room=CODE` invite links) without public room browsing, while preserving instant offline **Chơi với Máy** mode without requiring a running server.
- Gate online match starts on universal guest readiness (`allGuestsReady`) inside a *Trà đá vỉa hè* circular waiting room (`WaitingRoom.tsx`) with host-controlled bot slots (`+ Thêm Máy` / `− Bớt Máy`).

## Context
Owner confirmed `monopoly-mayhem`-style invite-code rooms, *Trà đá vỉa hè* waiting room UX, offline bot support, and standard single-container server deployment (`Dockerfile`, no edge-platform lock-in), resolving Open Decision #2.

## Decision
1. **Shared Protocol (L0 — `src/protocol/`):** Pure TypeScript wire types, `parseClientMessage`, `allGuestsReady`, and `projectMatchForPlayer` (zero React/DOM/`ws` dependencies).
2. **Authoritative Room Server (`server/`):** `LobbyRegistry` (`MAX_ACTIVE_ROOMS = 256`, 6-char codes), `RoomActor` with `Clock` abstraction (`RealClock` + `ManualClock` for deterministic tests), session-token reconnect, `30s` disconnect grace to `autoBot`, `45s` turn timeout, `60s` empty-room expiry, and `httpServer.ts` (`/healthz`, `/api/config`, `/api/metrics`, `/api/rooms`, `/ws`, gzip static serving).
3. **Client Transport (L1 — `src/net/`):** `useRoomSession` hook with `/api/config` probe, `?room=CODE` prefill/URL sync, `sessionStorage`/`localStorage` token persistence, exponential reconnect backoff, and monotonic `stateRev` checks.
4. **Deployment (`Dockerfile`):** 2-stage Node 22 build serving both `dist/` and `dist-server/index.js` on `PORT` (`8080`).

## Trade-off accepted
Single-process in-memory `LobbyRegistry` keeps deployment simple and deterministic via one standard Node process, deferring multi-instance Redis pub/sub until horizontal scaling is needed.

## Impossibilities & Consequences
- Client components must never compute or read other players' hands from online snapshots; only `myHand` and per-seat `handCount` exist on `PublicRoomView`.
- Joining an unknown room code returns `404` / `ROOM_NOT_FOUND` rather than silently creating a phantom room.

## Revisit when
- Horizontal scaling across multiple server instances or persistent player accounts/leaderboards is introduced.
