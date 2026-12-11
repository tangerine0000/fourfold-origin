import {
  callDoKiep,
  chooseBotMove,
  choosePreferredSuit,
  chooseWildSuit,
  drawCard,
  passTurn,
  penalizeMissedDoKiep,
  playCard,
  type GameState,
} from "../src/engine";
import {
  projectMatchForPlayer,
  type ClientMessage,
  type PublicRoomView,
  type RoomConfig,
} from "../src/protocol";
import { buildPublicSeats, type InternalSeat } from "./roomSeats";

export type GameActionMessage = Extract<
  ClientMessage,
  {
    type:
      | "PlayCard"
      | "ChooseWildSuit"
      | "DrawCard"
      | "PassTurn"
      | "CallDoKiep"
      | "CatchDoKiep";
  }
>;

export type MatchActionResult =
  | { readonly ok: true; readonly nextState: GameState }
  | { readonly ok: false; readonly message: string };

export function applyMatchAction(
  state: GameState,
  playerId: string,
  msg: GameActionMessage
): MatchActionResult {
  if (state.phase === "finished" || state.winnerId !== null) {
    return { ok: false, message: "Ván đấu đã kết thúc." };
  }

  let nextState: GameState;
  switch (msg.type) {
    case "PlayCard":
      nextState = playCard(state, playerId, msg.payload.cardId, msg.payload.chosenSuit);
      break;
    case "ChooseWildSuit":
      nextState = chooseWildSuit(state, playerId, msg.payload.suit);
      break;
    case "DrawCard":
      nextState = drawCard(state, playerId);
      break;
    case "PassTurn":
      nextState = passTurn(state, playerId);
      break;
    case "CallDoKiep":
      nextState = callDoKiep(state, playerId);
      break;
    case "CatchDoKiep":
      if (msg.payload.targetPlayerId === playerId) {
        return { ok: false, message: "Không thể tự bắt Độ Kiếp chính mình." };
      }
      nextState = penalizeMissedDoKiep(state, msg.payload.targetPlayerId);
      break;
  }

  if (nextState === state) {
    return { ok: false, message: "Nước đi không hợp lệ ở thời điểm này." };
  }
  return { ok: true, nextState };
}

export function computeBotDelayMs(state: GameState): number {
  const hasWild4Event = state.lastEvents.some(
    (evt) => evt.type === "suit_changed" && evt.via === "wild4"
  );
  const hasDraw2Event = state.lastEvents.some(
    (evt) => evt.type === "card_played" && evt.card.rank === "draw2"
  );
  const hasStackPenaltyEvent = state.lastEvents.some(
    (evt) => evt.type === "cards_drawn" && evt.reason === "stack_penalty"
  );
  const baseDelayMs = hasWild4Event
    ? 2600
    : hasDraw2Event
      ? 1900
      : hasStackPenaltyEvent
        ? 1100
        : 640;
  return state.vulnerableDoKiepPlayerId !== null
    ? Math.max(2400, baseDelayMs)
    : baseDelayMs;
}

export function executeBotStep(state: GameState, actorId: string): GameState {
  if (state.phase === "awaiting_suit" && state.pendingWild?.playerId === actorId) {
    const actor = state.players.find((p) => p.id === actorId);
    const chosenSuit = choosePreferredSuit(actor?.hand ?? []);
    return chooseWildSuit(state, actorId, chosenSuit);
  }

  if (state.phase !== "playing") {
    return state;
  }

  const action = chooseBotMove(state, actorId);
  switch (action.type) {
    case "penalize_do_kiep":
      return penalizeMissedDoKiep(state, action.targetPlayerId);
    case "call_do_kiep":
      return callDoKiep(state, actorId);
    case "play":
      return playCard(state, actorId, action.cardId, action.chosenSuit);
    case "pass":
      return passTurn(state, actorId);
    case "draw":
      return drawCard(state, actorId);
  }
}

export function buildPublicRoomView(params: {
  readonly roomId: string;
  readonly stateRev: number;
  readonly hostId: string | null;
  readonly config: RoomConfig;
  readonly seats: readonly InternalSeat[];
  readonly readyPlayers: ReadonlySet<string>;
  readonly gameState: GameState | null;
  readonly recipientId: string;
  readonly turnSecondsLeft: number | null;
  readonly includeLastEvents?: boolean;
}): PublicRoomView {
  return {
    roomId: params.roomId,
    stateRev: params.stateRev,
    hostId: params.hostId ?? "",
    isGameStarted: params.gameState !== null,
    config: params.config,
    seats: buildPublicSeats(params.seats, params.readyPlayers, params.gameState),
    match: params.gameState
      ? projectMatchForPlayer(
          params.gameState,
          params.recipientId,
          params.includeLastEvents ?? true
        )
      : null,
    turnSecondsLeft: params.turnSecondsLeft,
  };
}
