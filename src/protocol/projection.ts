import {
  SUITS,
  canCallDoKiep,
  canPassTurn,
  getPlayableCards,
  type GameState,
  type Suit,
} from "../engine";
import type { ClientMessage, PublicMatchView, PublicSeatView } from "./types";

const MAX_NAME_LEN = 32;
const MAX_ID_LEN = 64;
const MAX_TOKEN_LEN = 128;

export function allGuestsReady(
  seats: readonly PublicSeatView[],
  hostId: string
): boolean {
  return seats.every(
    (seat) => seat.isBot || !seat.isConnected || seat.id === hostId || seat.ready
  );
}

/**
 * Projects full authoritative GameState for a single recipient.
 * Guarantees opponents' hands and draw pile order never leave the server.
 */
export function projectMatchForPlayer(
  state: GameState,
  recipientId: string,
  includeLastEvents = true
): PublicMatchView {
  const recipient = state.players.find((p) => p.id === recipientId);
  const currentPlayer = state.players[state.currentPlayerIndex];
  const isRecipientTurn =
    state.phase === "playing" &&
    state.winnerId === null &&
    currentPlayer?.id === recipientId;

  const playableCardIds = isRecipientTurn
    ? getPlayableCards(state, recipientId).map((card) => card.id)
    : [];

  return {
    mode: state.mode,
    stackingEnabled: state.stackingEnabled,
    phase: state.phase,
    currentPlayerIndex: state.currentPlayerIndex,
    direction: state.direction,
    drawPileCount: state.drawPile.length,
    pendingDrawCount: state.pendingDrawCount,
    topDiscard: state.discardPile[state.discardPile.length - 1] ?? null,
    activeSuit: state.activeSuit,
    pendingWild: state.pendingWild,
    pendingDrawnCardId:
      currentPlayer?.id === recipientId ? state.pendingDrawnCardId : null,
    skippedPlayerId: state.skippedPlayerId,
    vulnerableDoKiepPlayerId: state.vulnerableDoKiepPlayerId,
    turnNumber: state.turnNumber,
    winnerId: state.winnerId,
    myHand: recipient ? [...recipient.hand] : [],
    playableCardIds,
    canPassTurn: canPassTurn(state, recipientId),
    canCallDoKiep: canCallDoKiep(state, recipientId),
    lastEvents: includeLastEvents ? state.lastEvents : [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isSuit(value: unknown): value is Suit {
  return typeof value === "string" && (SUITS as readonly string[]).includes(value);
}

function isBoundedString(value: unknown, maxLen: number): value is string {
  return typeof value === "string" && value.length <= maxLen;
}

function isNonEmptyBoundedString(value: unknown, maxLen: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maxLen;
}

export function parseClientMessage(raw: string): ClientMessage | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(parsed) || typeof parsed.type !== "string") {
    return null;
  }

  switch (parsed.type) {
    case "JoinRoom": {
      if (!isRecord(parsed.payload)) return null;
      const { playerName, avatarId, sessionToken } = parsed.payload;
      if (!isBoundedString(playerName, MAX_NAME_LEN)) return null;
      if (avatarId !== undefined && !isNonEmptyBoundedString(avatarId, MAX_ID_LEN)) {
        return null;
      }
      if (
        sessionToken !== undefined &&
        sessionToken !== null &&
        !isNonEmptyBoundedString(sessionToken, MAX_TOKEN_LEN)
      ) {
        return null;
      }
      return {
        type: "JoinRoom",
        payload: {
          playerName,
          ...(avatarId !== undefined ? { avatarId } : {}),
          ...(sessionToken !== undefined ? { sessionToken } : {}),
        },
      };
    }

    case "SelectAvatar": {
      if (!isRecord(parsed.payload)) return null;
      if (!isNonEmptyBoundedString(parsed.payload.avatarId, MAX_ID_LEN)) return null;
      return {
        type: "SelectAvatar",
        payload: { avatarId: parsed.payload.avatarId.trim() },
      };
    }

    case "ConfigureRoom": {
      if (!isRecord(parsed.payload)) return null;
      const { maxPlayers, stackingEnabled } = parsed.payload;
      if (maxPlayers === undefined && stackingEnabled === undefined) return null;
      if (
        maxPlayers !== undefined &&
        (typeof maxPlayers !== "number" || !Number.isInteger(maxPlayers))
      ) {
        return null;
      }
      if (stackingEnabled !== undefined && typeof stackingEnabled !== "boolean") {
        return null;
      }
      return {
        type: "ConfigureRoom",
        payload: {
          ...(maxPlayers !== undefined ? { maxPlayers } : {}),
          ...(stackingEnabled !== undefined ? { stackingEnabled } : {}),
        },
      };
    }

    case "ToggleReady":
    case "AddBot":
    case "StartGame":
    case "DrawCard":
    case "PassTurn":
    case "CallDoKiep":
    case "Rematch":
    case "ReturnToWaitingRoom":
    case "LeaveRoom":
      return { type: parsed.type };

    case "RemoveBot": {
      if (parsed.payload === undefined) {
        return { type: "RemoveBot" };
      }
      if (!isRecord(parsed.payload)) return null;
      if (
        parsed.payload.playerId !== undefined &&
        !isNonEmptyBoundedString(parsed.payload.playerId, MAX_ID_LEN)
      ) {
        return null;
      }
      return {
        type: "RemoveBot",
        payload:
          parsed.payload.playerId !== undefined
            ? { playerId: parsed.payload.playerId }
            : undefined,
      };
    }

    case "PlayCard": {
      if (!isRecord(parsed.payload)) return null;
      const { cardId, chosenSuit } = parsed.payload;
      if (!isNonEmptyBoundedString(cardId, MAX_ID_LEN)) return null;
      if (chosenSuit !== undefined && !isSuit(chosenSuit)) return null;
      return {
        type: "PlayCard",
        payload: {
          cardId,
          ...(chosenSuit !== undefined ? { chosenSuit } : {}),
        },
      };
    }

    case "ChooseWildSuit": {
      if (!isRecord(parsed.payload)) return null;
      if (!isSuit(parsed.payload.suit)) return null;
      return {
        type: "ChooseWildSuit",
        payload: { suit: parsed.payload.suit },
      };
    }

    case "CatchDoKiep": {
      if (!isRecord(parsed.payload)) return null;
      if (!isNonEmptyBoundedString(parsed.payload.targetPlayerId, MAX_ID_LEN)) return null;
      return {
        type: "CatchDoKiep",
        payload: { targetPlayerId: parsed.payload.targetPlayerId },
      };
    }

    default:
      return null;
  }
}
