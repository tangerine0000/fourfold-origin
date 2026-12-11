import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { DEFAULT_PLAYER_COUNT, MIN_PLAYERS, createGame, type GameState } from "../src/engine";
import type { ClientMessage, ErrorCode, RoomSummary, ServerMessage } from "../src/protocol";
import type { Clock } from "./clock";
import {
  applyMatchAction,
  buildPublicRoomView,
  computeBotDelayMs,
  executeBotStep,
} from "./roomEngine";
import {
  countConnectedHumans,
  findNextConnectedHumanId,
  pickInitialAvatar,
  sanitizePlayerName,
  toEnginePlayerConfigs,
  type InternalSeat,
} from "./roomSeats";
import { RoomTimerManager } from "./roomTimers";
import {
  activeTurnPlayerId,
  applyWaitingRoomAction,
  resetSeatsForWaitingRoom,
  validateCanStartMatch,
  type WaitingState,
} from "./roomWaiting";

export { DISCONNECT_GRACE_MS, EMPTY_ROOM_TIMEOUT_MS, TURN_TIMEOUT_MS } from "./roomTimers";
export const MAX_BOT_STEPS = 60;

export interface ClientSink {
  send(payload: string): void;
  close(code?: number, reason?: string): void;
}

interface ConnectedClient {
  readonly connId: string;
  readonly sink: ClientSink;
}

export type ConnectResult =
  | {
      readonly ok: true;
      readonly playerId: string;
      readonly sessionToken: string;
      readonly seatIndex: number;
      readonly connId: string;
    }
  | { readonly ok: false; readonly code: ErrorCode; readonly message: string };

export interface RoomActorOptions {
  readonly roomId: string;
  readonly clock: Clock;
  readonly devEnv?: boolean;
  readonly onEmptyExpire: (roomId: string, actor: RoomActor) => void;
}

export class RoomActor {
  readonly roomId: string;
  private readonly onEmptyExpire: (roomId: string, actor: RoomActor) => void;
  private readonly timers: RoomTimerManager;

  private readonly waiting: WaitingState = {
    config: { maxPlayers: DEFAULT_PLAYER_COUNT, mode: "classic", stackingEnabled: true },
    seats: [],
    hostId: null,
    readyPlayers: new Set<string>(),
    botCounter: 0,
  };
  private readonly sessions = new Map<string, string>();
  private readonly clients = new Map<string, ConnectedClient>();

  private gameState: GameState | null = null;
  private stateRev = 0;
  private botStreak = 0;
  private destroyed = false;

  constructor(options: RoomActorOptions) {
    this.roomId = options.roomId;
    this.onEmptyExpire = options.onEmptyExpire;
    this.timers = new RoomTimerManager(options.clock);
    this.scheduleEmptyExpiry();
  }

  minPlayersAllowed(): number {
    return MIN_PLAYERS;
  }

  getSummary(): RoomSummary {
    return {
      roomId: this.roomId,
      playerCount: this.waiting.seats.length,
      maxPlayers: this.waiting.config.maxPlayers,
      isGameStarted: this.gameState !== null,
    };
  }

  connectClient(
    playerName: string,
    avatarId: string | undefined,
    sessionToken: string | null | undefined,
    sink: ClientSink
  ): ConnectResult {
    if (this.destroyed) {
      return { ok: false, code: "ROOM_NOT_FOUND", message: "Phòng không còn tồn tại." };
    }

    if (sessionToken) {
      const existingId = this.sessions.get(sessionToken);
      const seatIdx = existingId ? this.waiting.seats.findIndex((s) => s.id === existingId) : -1;
      if (existingId && seatIdx >= 0) {
        return this.reconnectSeat(existingId, seatIdx, sessionToken, sink);
      }
    }

    if (this.gameState !== null) {
      return {
        ok: false,
        code: "GAME_ALREADY_STARTED",
        message: "Ván đấu đã bắt đầu, không thể tham gia.",
      };
    }

    if (this.waiting.seats.length >= this.waiting.config.maxPlayers) {
      return { ok: false, code: "ROOM_FULL", message: "Phòng đã đầy." };
    }

    const playerId = randomUUID();
    const nextToken = randomBytes(24).toString("base64url");
    const connId = randomUUID();
    const seat: InternalSeat = {
      id: playerId,
      name: sanitizePlayerName(playerName),
      avatarId: pickInitialAvatar(avatarId, this.waiting.seats),
      isBot: false,
      isConnected: true,
      autoBot: false,
    };

    const seatIndex = this.waiting.seats.length;
    this.waiting.seats.push(seat);
    this.sessions.set(nextToken, playerId);
    this.clients.set(playerId, { connId, sink });
    if (!this.waiting.hostId) this.waiting.hostId = playerId;

    this.timers.clearEmpty();
    this.waiting.readyPlayers.clear();

    this.sendToSink(sink, {
      type: "RoomJoined",
      payload: { roomId: this.roomId, playerId, sessionToken: nextToken, seatIndex },
    });
    this.broadcastViews();
    return { ok: true, playerId, sessionToken: nextToken, seatIndex, connId };
  }

  disconnectClient(playerId: string, connId?: string): void {
    if (this.destroyed) return;
    const active = this.clients.get(playerId);
    if (!active || (connId && active.connId !== connId)) return;

    this.clients.delete(playerId);
    const seat = this.waiting.seats.find((s) => s.id === playerId);
    if (!seat || seat.isBot) return;

    seat.isConnected = false;
    if (this.gameState === null) this.waiting.readyPlayers.clear();

    this.startGraceTimer(playerId);
    if (countConnectedHumans(this.waiting.seats) === 0) this.scheduleEmptyExpiry();
    this.broadcastViews();
  }

  handleClientMessage(playerId: string, msg: ClientMessage): void {
    if (this.destroyed || !this.waiting.seats.some((s) => s.id === playerId)) return;

    switch (msg.type) {
      case "JoinRoom":
        return;

      case "LeaveRoom":
        this.handleLeaveRoom(playerId);
        return;

      case "SelectAvatar":
      case "ToggleReady":
      case "ConfigureRoom":
      case "AddBot":
      case "RemoveBot": {
        const res = applyWaitingRoomAction(
          this.waiting,
          playerId,
          msg,
          this.gameState !== null,
          this.minPlayersAllowed()
        );
        if (!res.ok) return this.reject(playerId, res.code, res.message);
        this.broadcastViews();
        return;
      }

      case "StartGame":
        if (playerId !== this.waiting.hostId) {
          return this.reject(playerId, "NOT_HOST", "Chỉ Chủ phòng mới có quyền bắt đầu.");
        }
        if (this.gameState !== null) {
          return this.reject(playerId, "GAME_ALREADY_STARTED", "Ván đấu đã bắt đầu.");
        }
        this.startNewMatch(playerId, false);
        return;

      case "Rematch":
        if (playerId !== this.waiting.hostId) {
          return this.reject(playerId, "NOT_HOST", "Chỉ Chủ phòng mới có thể bắt đầu ván mới.");
        }
        if (!this.gameState || this.gameState.phase !== "finished") {
          return this.reject(playerId, "INVALID_ACTION", "Ván đấu chưa kết thúc.");
        }
        this.startNewMatch(playerId, true);
        return;

      case "ReturnToWaitingRoom": {
        if (playerId !== this.waiting.hostId) {
          return this.reject(playerId, "NOT_HOST", "Chỉ Chủ phòng mới có thể đưa bàn về phòng chờ.");
        }
        this.timers.clearStepTimers();
        this.gameState = null;
        this.botStreak = 0;
        resetSeatsForWaitingRoom(this.waiting);
        const remainingIds = new Set(this.waiting.seats.map((s) => s.id));
        for (const [token, ownerId] of this.sessions.entries()) {
          if (!remainingIds.has(ownerId)) this.sessions.delete(token);
        }
        this.broadcastViews();
        return;
      }

      case "PlayCard":
      case "ChooseWildSuit":
      case "DrawCard":
      case "PassTurn":
      case "CallDoKiep":
      case "CatchDoKiep": {
        if (!this.gameState) {
          return this.reject(playerId, "INVALID_ACTION", "Ván đấu chưa bắt đầu.");
        }
        const res = applyMatchAction(this.gameState, playerId, msg);
        if (!res.ok) return this.reject(playerId, "INVALID_ACTION", res.message);
        this.gameState = res.nextState;
        this.botStreak = 0;
        this.scheduleNextStep();
        this.broadcastViews(true);
      }
    }
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.timers.clearAll();
    for (const client of this.clients.values()) client.sink.close(1000, "Room closed");
    this.clients.clear();
  }

  private reconnectSeat(
    existingId: string,
    seatIdx: number,
    sessionToken: string,
    sink: ClientSink
  ): ConnectResult {
    const seat = this.waiting.seats[seatIdx]!;
    const prevClient = this.clients.get(existingId);
    const connId = randomUUID();
    this.clients.set(existingId, { connId, sink });
    prevClient?.sink.close(4001, "Replaced by newer connection");

    const wasAutoBot = seat.autoBot;
    this.timers.clearGrace(existingId);
    this.timers.clearEmpty();
    seat.isConnected = true;
    seat.autoBot = false;
    this.botStreak = 0;
    if (!this.waiting.hostId) this.waiting.hostId = existingId;

    if (this.gameState === null) {
      this.waiting.readyPlayers.clear();
    } else if (
      !this.timers.hasActiveStepTimer() ||
      (wasAutoBot && activeTurnPlayerId(this.gameState) === existingId)
    ) {
      this.scheduleNextStep();
    }

    this.sendToSink(sink, {
      type: "RoomJoined",
      payload: { roomId: this.roomId, playerId: existingId, sessionToken, seatIndex: seatIdx },
    });
    this.broadcastViews();
    return { ok: true, playerId: existingId, sessionToken, seatIndex: seatIdx, connId };
  }

  private handleLeaveRoom(playerId: string): void {
    const client = this.clients.get(playerId);
    this.clients.delete(playerId);
    this.timers.clearGrace(playerId);
    this.deleteSessionForPlayer(playerId);

    if (this.gameState === null) {
      this.waiting.seats = this.waiting.seats.filter((s) => s.id !== playerId);
      this.waiting.readyPlayers.clear();
    } else {
      const seat = this.waiting.seats.find((s) => s.id === playerId);
      if (seat && !seat.isBot) {
        seat.isConnected = false;
        seat.autoBot = true;
      }
    }

    if (this.waiting.hostId === playerId) {
      this.waiting.hostId = findNextConnectedHumanId(this.waiting.seats, playerId);
    }
    client?.sink.close(1000, "Left room");

    if (countConnectedHumans(this.waiting.seats) === 0) this.scheduleEmptyExpiry();
    if (this.gameState !== null) this.scheduleNextStep();
    this.broadcastViews();
  }

  private startNewMatch(requesterId: string, skipReadyCheck: boolean): void {
    const check = validateCanStartMatch(this.waiting, this.minPlayersAllowed(), skipReadyCheck);
    if (!check.ok) return this.reject(requesterId, check.code, check.message);

    const removedIds: string[] = [];
    this.waiting.seats = this.waiting.seats.filter((seat) => {
      if (!seat.isBot && !seat.isConnected) {
        removedIds.push(seat.id);
        return false;
      }
      return true;
    });
    for (const id of removedIds) {
      this.timers.clearGrace(id);
      this.deleteSessionForPlayer(id);
    }
    if (
      !this.waiting.hostId ||
      !this.waiting.seats.some((s) => s.id === this.waiting.hostId && !s.isBot)
    ) {
      this.waiting.hostId = findNextConnectedHumanId(this.waiting.seats);
    }

    this.gameState = createGame({
      seed: randomInt(1, 0xffffffff),
      mode: this.waiting.config.mode,
      stackingEnabled: this.waiting.config.stackingEnabled,
      players: toEnginePlayerConfigs(this.waiting.seats),
    });
    this.botStreak = 0;
    this.waiting.readyPlayers.clear();

    this.scheduleNextStep();
    this.broadcastViews(true);
  }

  private scheduleNextStep(): void {
    this.timers.clearStepTimers();
    const state = this.gameState;
    if (!state || state.phase === "finished" || this.destroyed) return;

    const actorId = activeTurnPlayerId(state);
    const activeSeat = actorId ? this.waiting.seats.find((s) => s.id === actorId) : undefined;
    if (!activeSeat) return;

    if (activeSeat.isBot || activeSeat.autoBot) {
      if (this.botStreak >= MAX_BOT_STEPS) return;
      const delayMs = state.phase === "awaiting_suit" ? 640 : computeBotDelayMs(state);
      this.timers.scheduleBot(delayMs, () => {
        if (!this.gameState || this.destroyed) return;
        const nextState = executeBotStep(this.gameState, activeSeat.id);
        if (nextState !== this.gameState) {
          this.gameState = nextState;
          this.botStreak += 1;
          this.scheduleNextStep();
          this.broadcastViews(true);
        }
      });
      return;
    }

    this.timers.scheduleTurnTimeout(() => {
      if (!this.gameState || this.destroyed) return;
      const nextState = executeBotStep(this.gameState, activeSeat.id);
      if (nextState !== this.gameState) {
        this.gameState = nextState;
        this.botStreak = 0;
        this.scheduleNextStep();
        this.broadcastViews(true);
      }
    });
  }

  private startGraceTimer(playerId: string): void {
    this.timers.scheduleGrace(playerId, () => {
      const seat = this.waiting.seats.find((s) => s.id === playerId);
      if (!seat || seat.isConnected || this.destroyed) return;

      if (this.gameState === null) {
        this.waiting.seats = this.waiting.seats.filter((s) => s.id !== playerId);
        this.deleteSessionForPlayer(playerId);
        this.waiting.readyPlayers.clear();
        if (this.waiting.hostId === playerId) {
          this.waiting.hostId = findNextConnectedHumanId(this.waiting.seats, playerId);
        }
        this.broadcastViews();
        return;
      }

      seat.autoBot = true;
      if (this.waiting.hostId === playerId) {
        this.waiting.hostId = findNextConnectedHumanId(this.waiting.seats, playerId);
      }
      this.scheduleNextStep();
      this.broadcastViews();
    });
  }

  private scheduleEmptyExpiry(): void {
    this.timers.scheduleEmpty(() => {
      if (this.destroyed || countConnectedHumans(this.waiting.seats) > 0) return;
      this.onEmptyExpire(this.roomId, this);
    });
  }

  private deleteSessionForPlayer(playerId: string): void {
    for (const [token, ownerId] of this.sessions.entries()) {
      if (ownerId === playerId) this.sessions.delete(token);
    }
  }

  private broadcastViews(includeMatchEvents = false): void {
    this.stateRev += 1;
    const turnSecondsLeft = this.timers.getTurnSecondsLeft();
    for (const [playerId, client] of this.clients.entries()) {
      const view = buildPublicRoomView({
        roomId: this.roomId,
        stateRev: this.stateRev,
        hostId: this.waiting.hostId,
        config: this.waiting.config,
        seats: this.waiting.seats,
        readyPlayers: this.waiting.readyPlayers,
        gameState: this.gameState,
        recipientId: playerId,
        turnSecondsLeft,
        includeLastEvents: includeMatchEvents,
      });
      this.sendToSink(client.sink, { type: "SyncView", payload: { view } });
    }
  }

  private reject(playerId: string, code: ErrorCode, message: string): void {
    const client = this.clients.get(playerId);
    if (!client) return;
    this.sendToSink(client.sink, { type: "ActionRejected", payload: { code, message } });
  }

  private sendToSink(sink: ClientSink, msg: ServerMessage): void {
    sink.send(JSON.stringify(msg));
  }
}
