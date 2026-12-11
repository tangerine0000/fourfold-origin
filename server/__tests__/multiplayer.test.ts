import { afterEach, describe, expect, it } from "vitest";
import { ROOM_CODE_LEN, isValidRoomCode } from "../../src/protocol";
import {
  DISCONNECT_GRACE_MS,
  EMPTY_ROOM_TIMEOUT_MS,
  TURN_TIMEOUT_MS,
} from "../room";
import { TestWsClient, connectAndJoin, createTestHarness, type TestHarness } from "./helpers";

let harness: TestHarness | null = null;

afterEach(async () => {
  if (harness) {
    await harness.close();
    harness = null;
  }
});

describe("Multiplayer HTTP & WebSocket Server", () => {
  it("serves healthz, config, metrics, and room summary endpoints", async () => {
    harness = await createTestHarness(false);

    const health = await fetch(`${harness.baseUrl}/healthz`);
    expect(health.status).toBe(200);
    expect(await health.text()).toBe("OK");

    const cfgRes = await fetch(`${harness.baseUrl}/api/config`);
    expect(cfgRes.status).toBe(200);
    expect(await cfgRes.json()).toEqual({
      devEnv: false,
      minPlayers: 2,
      maxPlayers: 6,
      protocolVersion: 1,
    });

    const missing = await fetch(`${harness.baseUrl}/api/rooms/ABY6GT`);
    expect(missing.status).toBe(404);

    const bad = await fetch(`${harness.baseUrl}/api/rooms/-BAD`);
    expect(bad.status).toBe(400);

    const created = await fetch(`${harness.baseUrl}/api/rooms`, { method: "POST" });
    expect(created.status).toBe(200);
    const { roomId } = (await created.json()) as { roomId: string };
    expect(roomId).toHaveLength(ROOM_CODE_LEN);
    expect(isValidRoomCode(roomId)).toBe(true);

    const summary = await fetch(`${harness.baseUrl}/api/rooms/${roomId}`);
    expect(summary.status).toBe(200);
    expect(await summary.json()).toEqual({
      roomId,
      playerCount: 0,
      maxPlayers: 4,
      isGameStarted: false,
    });
  });

  it("rejects joining a non-existent room without spawning phantom rooms", async () => {
    harness = await createTestHarness(false);
    const guest = new TestWsClient(`${harness.wsBaseUrl}/ws?room=NOPE99`);
    await guest.waitOpen();
    const msg = await guest.nextMessage();
    expect(msg).toEqual({
      type: "ActionRejected",
      payload: {
        code: "ROOM_NOT_FOUND",
        message: 'Không tìm thấy phòng "NOPE99".',
      },
    });
    expect(harness.registry.size()).toBe(0);
    await guest.close();
  });

  it("enforces waiting-room readiness, ready resets on seat changes, and host start gate", async () => {
    harness = await createTestHarness(false);

    const host = await connectAndJoin(`${harness.wsBaseUrl}/ws?create=1`, "Chủ Bàn", "dragon");
    const roomId = host.joined.roomId;
    expect(host.view.hostId).toBe(host.joined.playerId);

    const guest = await connectAndJoin(
      `${harness.wsBaseUrl}/ws?room=${roomId}`,
      "Khách A",
      "tiger"
    );
    const hostAfterJoin = await host.client.nextSyncView();
    expect(hostAfterJoin.seats).toHaveLength(2);

    // Host cannot toggle ready
    host.client.send({ type: "ToggleReady" });
    const hostRej = await host.client.nextMessage();
    expect(hostRej.type).toBe("ActionRejected");

    // Host cannot start until guest is ready
    host.client.send({ type: "StartGame" });
    const notReadyErr = await host.client.nextMessage();
    expect(notReadyErr.type).toBe("ActionRejected");
    if (notReadyErr.type === "ActionRejected") {
      expect(notReadyErr.payload.code).toBe("GUESTS_NOT_READY");
    }

    // Guest becomes ready -> adding a bot resets guest ready flag
    guest.client.send({ type: "ToggleReady" });
    const readyView = await host.client.nextSyncView();
    expect(readyView.seats[1]?.ready).toBe(true);
    await guest.client.nextSyncView();

    host.client.send({ type: "AddBot" });
    const afterBotHost = await host.client.nextSyncView();
    expect(afterBotHost.seats).toHaveLength(3);
    expect(afterBotHost.seats[1]?.ready).toBe(false);
    expect(afterBotHost.seats[2]?.isBot).toBe(true);
    expect(afterBotHost.seats[2]?.ready).toBe(true);
    await guest.client.nextSyncView();

    // Guest readies again -> Host toggles stackingEnabled: false -> resets ready & propagates config
    guest.client.send({ type: "ToggleReady" });
    await host.client.nextSyncView();
    await guest.client.nextSyncView();

    host.client.send({ type: "ConfigureRoom", payload: { stackingEnabled: false } });
    const afterStackHost = await host.client.nextSyncView();
    expect(afterStackHost.config.stackingEnabled).toBe(false);
    expect(afterStackHost.seats[1]?.ready).toBe(false);
    await guest.client.nextSyncView();

    // Guest readies again -> Host starts match
    guest.client.send({ type: "ToggleReady" });
    await host.client.nextSyncView();
    await guest.client.nextSyncView();

    host.client.send({ type: "StartGame" });
    const hostMatchView = await host.client.nextSyncView();
    const guestMatchView = await guest.client.nextSyncView();

    expect(hostMatchView.isGameStarted).toBe(true);
    expect(hostMatchView.config.stackingEnabled).toBe(false);
    expect(hostMatchView.match?.stackingEnabled).toBe(false);
    expect(guestMatchView.match?.stackingEnabled).toBe(false);
    expect(hostMatchView.match?.pendingDrawCount).toBe(0);
    expect(hostMatchView.match?.myHand).toHaveLength(7);
    expect(guestMatchView.match?.myHand).toHaveLength(7);

    // Strict fog-of-war: hands are disjoint and opponent handCount is exposed
    const hostCardIds = new Set(hostMatchView.match?.myHand.map((c) => c.id));
    for (const card of guestMatchView.match?.myHand ?? []) {
      expect(hostCardIds.has(card.id)).toBe(false);
    }
    expect(hostMatchView.seats[1]?.handCount).toBe(7);

    await host.client.close();
    await guest.client.close();
  });

  it("supports session token reconnect, disconnect grace auto-bot, turn timeout, and empty room cleanup", async () => {
    harness = await createTestHarness(false);

    const host = await connectAndJoin(`${harness.wsBaseUrl}/ws?create=1`, "Minh", "dragon");
    const roomId = host.joined.roomId;
    const guest = await connectAndJoin(
      `${harness.wsBaseUrl}/ws?room=${roomId}`,
      "Lan",
      "rabbit"
    );
    await host.client.nextSyncView();

    guest.client.send({ type: "ToggleReady" });
    await host.client.nextSyncView();
    await guest.client.nextSyncView();

    host.client.send({ type: "StartGame" });
    const initialHostView = await host.client.nextSyncView();
    await guest.client.nextSyncView();
    expect(initialHostView.turnSecondsLeft).toBe(45);

    // Host draws (and passes if drawn card is playable) so Guest is guaranteed to be on turn
    host.client.send({ type: "DrawCard" });
    const hostAfterDraw = await host.client.nextSyncView();
    await guest.client.nextSyncView();
    if (hostAfterDraw.match?.pendingDrawnCardId) {
      host.client.send({ type: "PassTurn" });
      await host.client.nextSyncView();
      await guest.client.nextSyncView();
    }

    // Guest disconnects while it is Guest's turn -> grace expires -> autoBot takes Guest's turn
    await guest.client.close();
    await host.client.waitForView((v) => v.seats[1]?.isConnected === false);

    harness.clock.advance(DISCONNECT_GRACE_MS + 10);
    harness.clock.advance(3_000);

    const viewAfterGrace = await host.client.waitForView(
      (v) => (v.match?.turnNumber ?? 0) >= 3
    );
    expect(viewAfterGrace.match?.turnNumber).toBeGreaterThanOrEqual(3);

    // Guest reconnects using saved sessionToken -> restores hand and connection state
    const reconnected = await connectAndJoin(
      `${harness.wsBaseUrl}/ws?room=${roomId}`,
      "Lan",
      "rabbit",
      guest.joined.sessionToken
    );
    expect(reconnected.joined.playerId).toBe(guest.joined.playerId);
    expect(reconnected.view.seats[1]?.isConnected).toBe(true);
    expect(reconnected.view.match?.myHand.length).toBe(viewAfterGrace.seats[1]?.handCount);
    await host.client.nextSyncView();

    // Turn timeout triggers automatic fallback play/draw on human turn
    const turnBeforeTimeout = reconnected.view.match?.turnNumber ?? 0;
    harness.clock.advance(TURN_TIMEOUT_MS + 10);
    harness.clock.advance(1_000);
    const afterTimeout = await host.client.waitForView(
      (v) => (v.match?.turnNumber ?? 0) > turnBeforeTimeout
    );
    expect(afterTimeout.match?.turnNumber).toBeGreaterThan(turnBeforeTimeout);

    // Host returns everyone to waiting room -> rematch / waiting room works
    host.client.send({ type: "ReturnToWaitingRoom" });
    const waitingView = await host.client.waitForView((v) => !v.isGameStarted);
    expect(waitingView.seats).toHaveLength(2);

    // Both clients disconnect -> empty room expires and unregisters from registry
    await host.client.close();
    await reconnected.client.close();
    await new Promise((r) => setTimeout(r, 30));
    harness.clock.advance(EMPTY_ROOM_TIMEOUT_MS + 10);
    expect(harness.registry.size()).toBe(0);
  });

  it("allows Rematch with skipReadyCheck when all guests were cleared by match start", async () => {
    const { validateCanStartMatch } = await import("../roomWaiting");
    const waiting = {
      config: { maxPlayers: 4, mode: "classic" as const, stackingEnabled: true },
      seats: [
        { id: "h", name: "Host", avatarId: "dragon", isBot: false, isConnected: true, autoBot: false },
        { id: "g", name: "Guest", avatarId: "tiger", isBot: false, isConnected: true, autoBot: false },
      ],
      hostId: "h",
      readyPlayers: new Set<string>(),
      botCounter: 0,
    };
    expect(validateCanStartMatch(waiting, 2, false)).toEqual({
      ok: false,
      code: "GUESTS_NOT_READY",
      message: "Còn thành viên chưa bấm Sẵn sàng.",
    });
    expect(validateCanStartMatch(waiting, 2, true)).toEqual({ ok: true });
  });
});
