import type {
  Card,
  GameEvent,
  GameMode,
  GamePhase,
  PendingWildChoice,
  Suit,
  TurnDirection,
} from "../engine";

export const PROTOCOL_VERSION = 1;
export const ROOM_CODE_LEN = 6;
export const ROOM_CODE_MAX_LEN = 16;
export const ROOM_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Validates normalized uppercase room codes (e.g. `ABY6GT` or legacy `SGN-TEST`).
 */
export function isValidRoomCode(code: string): boolean {
  if (code.length === 0 || code.length > ROOM_CODE_MAX_LEN) {
    return false;
  }
  const first = code.charCodeAt(0);
  const last = code.charCodeAt(code.length - 1);
  if (!isAsciiUpperOrDigit(first) || !isAsciiUpperOrDigit(last)) {
    return false;
  }
  for (let i = 0; i < code.length; i += 1) {
    const c = code.charCodeAt(i);
    if (!isAsciiUpperOrDigit(c) && c !== 45 /* '-' */) {
      return false;
    }
  }
  return true;
}

function isAsciiUpperOrDigit(code: number): boolean {
  return (code >= 65 && code <= 90) || (code >= 48 && code <= 57);
}

export interface RoomConfig {
  readonly maxPlayers: number;
  readonly mode: GameMode;
  readonly stackingEnabled: boolean;
}

export interface PublicSeatView {
  readonly id: string;
  readonly name: string;
  readonly avatarId: string;
  readonly seatIndex: number;
  readonly isBot: boolean;
  readonly isConnected: boolean;
  readonly ready: boolean;
  readonly handCount: number;
  readonly calledDoKiep: boolean;
}

export interface PublicMatchView {
  readonly mode: GameMode;
  readonly stackingEnabled: boolean;
  readonly phase: GamePhase;
  readonly currentPlayerIndex: number;
  readonly direction: TurnDirection;
  readonly drawPileCount: number;
  readonly pendingDrawCount: number;
  readonly topDiscard: Card | null;
  readonly activeSuit: Suit;
  readonly pendingWild: PendingWildChoice | null;
  readonly pendingDrawnCardId: string | null;
  readonly skippedPlayerId: string | null;
  readonly vulnerableDoKiepPlayerId: string | null;
  readonly turnNumber: number;
  readonly winnerId: string | null;
  readonly myHand: readonly Card[];
  readonly playableCardIds: readonly string[];
  readonly canPassTurn: boolean;
  readonly canCallDoKiep: boolean;
  readonly lastEvents: readonly GameEvent[];
}

export interface PublicRoomView {
  readonly roomId: string;
  readonly stateRev: number;
  readonly hostId: string;
  readonly isGameStarted: boolean;
  readonly config: RoomConfig;
  readonly seats: readonly PublicSeatView[];
  readonly match: PublicMatchView | null;
  readonly turnSecondsLeft: number | null;
}

export interface RoomSummary {
  readonly roomId: string;
  readonly playerCount: number;
  readonly maxPlayers: number;
  readonly isGameStarted: boolean;
}

export interface ServerConfigResponse {
  readonly devEnv: boolean;
  readonly minPlayers: number;
  readonly maxPlayers: number;
  readonly protocolVersion: number;
}

export type ErrorCode =
  | "ROOM_NOT_FOUND"
  | "ROOM_FULL"
  | "GAME_ALREADY_STARTED"
  | "INVALID_NAME"
  | "NOT_HOST"
  | "NOT_ENOUGH_PLAYERS"
  | "GUESTS_NOT_READY"
  | "INVALID_ACTION"
  | "RATE_LIMITED"
  | "SERVER_FULL";

export type ClientMessage =
  | {
      readonly type: "JoinRoom";
      readonly payload: {
        readonly playerName: string;
        readonly avatarId?: string;
        readonly sessionToken?: string | null;
      };
    }
  | {
      readonly type: "SelectAvatar";
      readonly payload: { readonly avatarId: string };
    }
  | {
      readonly type: "ConfigureRoom";
      readonly payload: {
        readonly maxPlayers?: number;
        readonly stackingEnabled?: boolean;
      };
    }
  | { readonly type: "ToggleReady" }
  | { readonly type: "AddBot" }
  | {
      readonly type: "RemoveBot";
      readonly payload?: { readonly playerId?: string };
    }
  | { readonly type: "StartGame" }
  | {
      readonly type: "PlayCard";
      readonly payload: { readonly cardId: string; readonly chosenSuit?: Suit };
    }
  | {
      readonly type: "ChooseWildSuit";
      readonly payload: { readonly suit: Suit };
    }
  | { readonly type: "DrawCard" }
  | { readonly type: "PassTurn" }
  | { readonly type: "CallDoKiep" }
  | {
      readonly type: "CatchDoKiep";
      readonly payload: { readonly targetPlayerId: string };
    }
  | { readonly type: "Rematch" }
  | { readonly type: "ReturnToWaitingRoom" }
  | { readonly type: "LeaveRoom" };

export type ServerMessage =
  | {
      readonly type: "RoomJoined";
      readonly payload: {
        readonly roomId: string;
        readonly playerId: string;
        readonly sessionToken: string;
        readonly seatIndex: number;
      };
    }
  | {
      readonly type: "SyncView";
      readonly payload: { readonly view: PublicRoomView };
    }
  | {
      readonly type: "ActionRejected";
      readonly payload: { readonly code: ErrorCode; readonly message: string };
    }
  | {
      readonly type: "RoomClosed";
      readonly payload: { readonly reason: string };
    };
