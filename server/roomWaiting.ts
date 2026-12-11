import { MAX_PLAYERS, type GameState } from "../src/engine";
import { allGuestsReady, type ClientMessage, type ErrorCode, type RoomConfig } from "../src/protocol";
import {
  buildPublicSeats,
  createBotSeat,
  findNextConnectedHumanId,
  sanitizeAvatarId,
  type InternalSeat,
} from "./roomSeats";

export interface WaitingState {
  config: RoomConfig;
  seats: InternalSeat[];
  hostId: string | null;
  readonly readyPlayers: Set<string>;
  botCounter: number;
}

export type WaitingActionMessage = Extract<
  ClientMessage,
  { type: "SelectAvatar" | "ToggleReady" | "ConfigureRoom" | "AddBot" | "RemoveBot" }
>;

export type WaitingActionResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly code: ErrorCode; readonly message: string };

function findLastBotIndex(seats: readonly InternalSeat[]): number {
  for (let i = seats.length - 1; i >= 0; i -= 1) {
    if (seats[i]?.isBot) return i;
  }
  return -1;
}

export function applyWaitingRoomAction(
  state: WaitingState,
  playerId: string,
  msg: WaitingActionMessage,
  isGameStarted: boolean,
  minPlayersAllowed: number
): WaitingActionResult {
  const seat = state.seats.find((s) => s.id === playerId);
  if (!seat) {
    return { ok: false, code: "INVALID_ACTION", message: "Không tìm thấy người chơi." };
  }

  if (msg.type === "SelectAvatar") {
    if (isGameStarted) {
      return { ok: false, code: "INVALID_ACTION", message: "Chỉ có thể đổi nhân vật khi ở phòng chờ." };
    }
    const cleanAvatar = sanitizeAvatarId(msg.payload.avatarId);
    if (!cleanAvatar) {
      return { ok: false, code: "INVALID_ACTION", message: "Nhân vật không hợp lệ." };
    }
    seat.avatarId = cleanAvatar;
    return { ok: true };
  }

  if (msg.type === "ToggleReady") {
    if (isGameStarted || playerId === state.hostId) {
      return { ok: false, code: "INVALID_ACTION", message: "Chủ phòng không cần bấm sẵn sàng." };
    }
    if (state.readyPlayers.has(playerId)) {
      state.readyPlayers.delete(playerId);
    } else {
      state.readyPlayers.add(playerId);
    }
    return { ok: true };
  }

  if (playerId !== state.hostId) {
    return { ok: false, code: "NOT_HOST", message: "Chỉ Chủ phòng mới có quyền thao tác này." };
  }
  if (isGameStarted) {
    return { ok: false, code: "GAME_ALREADY_STARTED", message: "Ván đấu đã bắt đầu." };
  }

  if (msg.type === "ConfigureRoom") {
    const nextMax =
      msg.payload.maxPlayers !== undefined
        ? Math.max(
            Math.max(minPlayersAllowed, state.seats.length),
            Math.min(MAX_PLAYERS, msg.payload.maxPlayers)
          )
        : state.config.maxPlayers;
    const nextStacking =
      msg.payload.stackingEnabled !== undefined
        ? msg.payload.stackingEnabled
        : state.config.stackingEnabled;
    state.config = {
      ...state.config,
      maxPlayers: nextMax,
      stackingEnabled: nextStacking,
    };
    state.readyPlayers.clear();
    return { ok: true };
  }

  if (msg.type === "AddBot") {
    if (state.seats.length >= state.config.maxPlayers) {
      return { ok: false, code: "ROOM_FULL", message: "Bàn đã đủ người chơi." };
    }
    state.botCounter += 1;
    state.seats.push(createBotSeat(state.seats, state.botCounter));
    state.readyPlayers.clear();
    return { ok: true };
  }

  const targetId = msg.payload?.playerId;
  const idx = targetId
    ? state.seats.findIndex((s) => s.isBot && s.id === targetId)
    : findLastBotIndex(state.seats);
  if (idx < 0) {
    return { ok: false, code: "INVALID_ACTION", message: "Không có Máy để gỡ." };
  }
  state.seats.splice(idx, 1);
  state.readyPlayers.clear();
  return { ok: true };
}

export function validateCanStartMatch(
  state: WaitingState,
  minPlayersAllowed: number,
  skipReadyCheck = false
): WaitingActionResult {
  const activeCount = state.seats.filter((s) => s.isBot || s.isConnected).length;
  if (activeCount < minPlayersAllowed) {
    return {
      ok: false,
      code: "NOT_ENOUGH_PLAYERS",
      message: `Cần ít nhất ${minPlayersAllowed} người đang kết nối hoặc Máy để bắt đầu.`,
    };
  }
  if (!skipReadyCheck) {
    const publicSeats = buildPublicSeats(state.seats, state.readyPlayers, null);
    if (!allGuestsReady(publicSeats, state.hostId ?? "")) {
      return {
        ok: false,
        code: "GUESTS_NOT_READY",
        message: "Còn thành viên chưa bấm Sẵn sàng.",
      };
    }
  }
  return { ok: true };
}

export function resetSeatsForWaitingRoom(state: WaitingState): void {
  state.readyPlayers.clear();
  state.seats = state.seats.filter((seat) => seat.isBot || seat.isConnected);
  if (
    !state.hostId ||
    !state.seats.some((s) => s.id === state.hostId && !s.isBot)
  ) {
    state.hostId = findNextConnectedHumanId(state.seats);
  }
}

export function activeTurnPlayerId(state: GameState): string | null {
  if (state.phase === "awaiting_suit" && state.pendingWild) {
    return state.pendingWild.playerId;
  }
  return state.players[state.currentPlayerIndex]?.id ?? null;
}
