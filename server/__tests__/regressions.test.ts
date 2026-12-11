import { afterEach, describe, expect, it } from "vitest";
import type { ServerMessage } from "../../src/protocol";
import { ManualClock } from "../clock";
import { LobbyRegistry } from "../registry";
import { DISCONNECT_GRACE_MS, MAX_BOT_STEPS, type ClientSink } from "../room";
import { connectAndJoin, createTestHarness, type TestHarness } from "./helpers";

let harness: TestHarness | null = null;

afterEach(async () => {
  if (harness) {
    await harness.close();
    harness = null;
  }
});

function makeMemSink() {
  const messages: ServerMessage[] = [];
  const sink: ClientSink = {
    send(payload: string) {
      messages.push(JSON.parse(payload) as ServerMessage);
    },
    close() {},
  };
  return { messages, sink };
}

describe("Multiplayer Server Regressions", () => {
  it("enforces minPlayers: 2 even when DEV_ENV=true and rejects 1-player StartGame without crashing", async () => {
    harness = await createTestHarness(true);

    const cfgRes = await fetch(`${harness.baseUrl}/api/config`);
    expect(cfgRes.status).toBe(200);
    expect(await cfgRes.json()).toEqual({
      devEnv: true,
      minPlayers: 2,
      maxPlayers: 6,
      protocolVersion: 1,
    });

    const host = await connectAndJoin(`${harness.wsBaseUrl}/ws?create=1`, "SoloHost", "dragon");
    host.client.send({ type: "StartGame" });

    const rej = await host.client.nextMessage();
    expect(rej).toEqual({
      type: "ActionRejected",
      payload: {
        code: "NOT_ENOUGH_PLAYERS",
        message: "Cần ít nhất 2 người đang kết nối hoặc Máy để bắt đầu.",
      },
    });
    expect(harness.registry.size()).toBe(1);
    await host.client.close();
  });

  it("handles duplicate StartGame and over-capacity AddBot gracefully without kicking the host", async () => {
    harness = await createTestHarness(false);
    const host = await connectAndJoin(`${harness.wsBaseUrl}/ws?create=1`, "Chủ Phòng", "dragon");

    host.client.send({ type: "ConfigureRoom", payload: { maxPlayers: 2 } });
    await host.client.nextSyncView();

    host.client.send({ type: "AddBot" });
    await host.client.nextSyncView();

    host.client.send({ type: "AddBot" });
    const fullRej = await host.client.nextMessage();
    expect(fullRej.type).toBe("ActionRejected");
    if (fullRej.type === "ActionRejected") {
      expect(fullRej.payload.code).toBe("ROOM_FULL");
    }

    host.client.send({ type: "StartGame" });
    const startedView = await host.client.nextSyncView();
    expect(startedView.isGameStarted).toBe(true);

    host.client.send({ type: "StartGame" });
    const dupRej = await host.client.nextMessage();
    expect(dupRej).toEqual({
      type: "ActionRejected",
      payload: {
        code: "GAME_ALREADY_STARTED",
        message: "Ván đấu đã bắt đầu.",
      },
    });

    // Room and host connection remain fully operational.
    host.client.send({ type: "DrawCard" });
    const afterDraw = await host.client.nextSyncView();
    expect(afterDraw.stateRev).toBeGreaterThan(startedView.stateRev);
    await host.client.close();
  });

  it("does not replay stale lastEvents on non-match syncs and validates SelectAvatar strictly", async () => {
    const clock = new ManualClock(1_000_000);
    const registry = new LobbyRegistry({ devEnv: false, clock });
    const room = registry.tryCreateRoom()!;
    const hostSink = makeMemSink();
    const guestSink = makeMemSink();

    const host = room.connectClient("Host", "dragon", null, hostSink.sink);
    const guest = room.connectClient("Guest", "tiger", null, guestSink.sink);
    expect(host.ok && guest.ok).toBe(true);
    if (!host.ok || !guest.ok) return;

    // Invalid avatar IDs (including 'crane' or HTML-like strings) are rejected.
    hostSink.messages.length = 0;
    room.handleClientMessage(host.playerId, {
      type: "SelectAvatar",
      payload: { avatarId: "crane" },
    });
    expect(hostSink.messages[0]).toEqual({
      type: "ActionRejected",
      payload: { code: "INVALID_ACTION", message: "Nhân vật không hợp lệ." },
    });

    room.handleClientMessage(guest.playerId, { type: "ToggleReady" });
    room.handleClientMessage(host.playerId, { type: "StartGame" });
    room.handleClientMessage(host.playerId, { type: "DrawCard" });

    const lastMatchMsg = hostSink.messages.at(-1);
    expect(lastMatchMsg?.type).toBe("SyncView");
    if (lastMatchMsg?.type === "SyncView") {
      expect(lastMatchMsg.payload.view.match?.lastEvents.length).toBeGreaterThan(0);
    }

    // SelectAvatar is disallowed once match starts.
    guestSink.messages.length = 0;
    room.handleClientMessage(guest.playerId, {
      type: "SelectAvatar",
      payload: { avatarId: "cat" },
    });
    expect(guestSink.messages[0]?.type).toBe("ActionRejected");

    // Disconnect sync must NOT replay previous match lastEvents.
    hostSink.messages.length = 0;
    room.disconnectClient(guest.playerId, guest.connId);
    const afterDisc = hostSink.messages.at(-1);
    expect(afterDisc?.type).toBe("SyncView");
    if (afterDisc?.type === "SyncView") {
      expect(afterDisc.payload.view.match?.lastEvents).toEqual([]);
    }

    registry.shutdownAll();
  });

  it("blocks StartGame with disconnected unready guest and prunes left/disconnected seats on StartGame & Rematch", async () => {
    const clock = new ManualClock(1_000_000);
    const registry = new LobbyRegistry({ devEnv: false, clock });
    const room = registry.tryCreateRoom()!;
    const hostSink = makeMemSink();

    const host = room.connectClient("Host", "dragon", null, hostSink.sink);
    const guest1 = room.connectClient("OfflineGuest", "tiger", null, makeMemSink().sink);
    expect(host.ok && guest1.ok).toBe(true);
    if (!host.ok || !guest1.ok) return;

    // Guest1 drops before match starts -> host alone cannot start.
    room.disconnectClient(guest1.playerId, guest1.connId);
    hostSink.messages.length = 0;
    room.handleClientMessage(host.playerId, { type: "StartGame" });
    expect(hostSink.messages.at(-1)).toEqual({
      type: "ActionRejected",
      payload: {
        code: "NOT_ENOUGH_PLAYERS",
        message: "Cần ít nhất 2 người đang kết nối hoặc Máy để bắt đầu.",
      },
    });

    // Ready Guest2 + Bot join -> StartGame prunes OfflineGuest and starts cleanly.
    const guest2 = room.connectClient("Guest2", "rabbit", null, makeMemSink().sink);
    expect(guest2.ok).toBe(true);
    if (!guest2.ok) return;
    room.handleClientMessage(host.playerId, { type: "AddBot" });
    room.handleClientMessage(guest2.playerId, { type: "ToggleReady" });
    hostSink.messages.length = 0;
    room.handleClientMessage(host.playerId, { type: "StartGame" });

    const startSync = hostSink.messages.at(-1);
    expect(startSync?.type).toBe("SyncView");
    if (startSync?.type === "SyncView") {
      expect(startSync.payload.view.seats.map((s) => s.name)).toEqual([
        "Host",
        "Guest2",
        "Hỏa Phụng",
      ]);
    }

    // Guest2 leaves mid-game -> Rematch prunes Guest2 so no ghost seat remains.
    room.handleClientMessage(guest2.playerId, { type: "LeaveRoom" });
    const internal = room as unknown as {
      gameState: { phase: string; winnerId: string | null };
    };
    internal.gameState = { ...internal.gameState, phase: "finished", winnerId: host.playerId };
    hostSink.messages.length = 0;
    room.handleClientMessage(host.playerId, { type: "Rematch" });

    const rematchSync = hostSink.messages.at(-1);
    expect(rematchSync?.type).toBe("SyncView");
    if (rematchSync?.type === "SyncView") {
      expect(rematchSync.payload.view.seats.map((s) => s.name)).toEqual(["Host", "Hỏa Phụng"]);
    }

    registry.shutdownAll();
  });

  it("resets botStreak on reconnect after hitting MAX_BOT_STEPS so the match never freezes", async () => {
    const clock = new ManualClock(1_000_000);
    const registry = new LobbyRegistry({ devEnv: false, clock });
    const room = registry.tryCreateRoom()!;
    const h1Sink = makeMemSink();

    const h1 = room.connectClient("Host1", "dragon", null, h1Sink.sink);
    const h2 = room.connectClient("Guest2", "tiger", null, makeMemSink().sink);
    expect(h1.ok && h2.ok).toBe(true);
    if (!h1.ok || !h2.ok) return;

    room.handleClientMessage(h1.playerId, { type: "AddBot" });
    room.handleClientMessage(h2.playerId, { type: "ToggleReady" });
    room.handleClientMessage(h1.playerId, { type: "StartGame" });

    const internal = room as unknown as {
      botStreak: number;
      timers: { hasActiveStepTimer(): boolean };
      gameState: { phase: string } | null;
    };

    // H1 disconnects, becomes autoBot after grace; H2 leaves so all seats are bots/autoBot.
    room.disconnectClient(h1.playerId, h1.connId);
    clock.advance(DISCONNECT_GRACE_MS + 100);
    room.handleClientMessage(h2.playerId, { type: "LeaveRoom" });

    // Advance one bot step from MAX_BOT_STEPS - 1 so scheduleNextStep deterministically hits the cap.
    internal.botStreak = MAX_BOT_STEPS - 1;
    clock.advance(3_000);

    expect(internal.botStreak).toBe(MAX_BOT_STEPS);
    expect(internal.gameState?.phase).toBe("playing");
    expect(internal.timers.hasActiveStepTimer()).toBe(false);

    // Reconnecting H1 resets botStreak and restarts step scheduling.
    const reconn = room.connectClient("Host1", "dragon", h1.sessionToken, makeMemSink().sink);
    expect(reconn.ok).toBe(true);
    expect(internal.botStreak).toBe(0);
    expect(internal.timers.hasActiveStepTimer()).toBe(true);

    registry.shutdownAll();
  });
});
