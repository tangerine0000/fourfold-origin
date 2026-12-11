import {
  canCallDoKiep,
  canPassTurn,
  getPlayableCards,
  type Card,
  type GameEvent,
  type GamePhase,
  type GameState,
  type PendingWildChoice,
  type Suit,
  type TurnDirection,
} from "../engine";
import type { PublicRoomView } from "../protocol";

export interface TableSeat {
  readonly id: string;
  readonly name: string;
  readonly avatarId: string;
  readonly seatIndex: number;
  readonly isBot: boolean;
  readonly isConnected: boolean;
  readonly handCount: number;
  readonly calledDoKiep: boolean;
}

export interface TableViewModel {
  readonly isOnline: boolean;
  readonly roomId: string | null;
  readonly isHost: boolean;
  readonly localPlayerId: string;
  readonly localSeat: TableSeat | undefined;
  readonly opponents: readonly TableSeat[];
  readonly seats: readonly TableSeat[];
  readonly phase: GamePhase;
  readonly stackingEnabled: boolean;
  readonly activePlayerId: string;
  readonly activeSuit: Suit;
  readonly direction: TurnDirection;
  readonly drawPileCount: number;
  readonly pendingDrawCount: number;
  readonly topDiscard: Card | undefined;
  readonly pendingWild: PendingWildChoice | null;
  readonly pendingDrawnCardId: string | null;
  readonly skippedPlayerId: string | null;
  readonly vulnerableDoKiepPlayerId: string | null;
  readonly turnNumber: number;
  readonly winner: TableSeat | null;
  readonly myHand: readonly Card[];
  readonly playableIds: ReadonlySet<string>;
  readonly canPassTurn: boolean;
  readonly showDoKiepButton: boolean;
  readonly lastEvents: readonly GameEvent[];
  readonly turnSecondsLeft: number | null;
}

export function rotateOpponentsForSeat(
  seats: readonly TableSeat[],
  localSeatIndex: number
): readonly TableSeat[] {
  const total = seats.length;
  if (total <= 1) return [];
  const safeStart = ((localSeatIndex % total) + total) % total;
  const ordered: TableSeat[] = [];
  for (let offset = 1; offset < total; offset += 1) {
    const seat = seats[(safeStart + offset) % total];
    if (seat) ordered.push(seat);
  }
  return ordered;
}

export function fromOfflineState(state: GameState): TableViewModel {
  const localPlayerId = "human";
  const seats: TableSeat[] = state.players.map((p, idx) => ({
    id: p.id,
    name: p.name,
    avatarId: p.avatarId,
    seatIndex: idx,
    isBot: p.isBot,
    isConnected: true,
    handCount: p.hand.length,
    calledDoKiep: p.calledDoKiep,
  }));

  const localSeat = seats[0];
  const localEnginePlayer = state.players[0];
  const currentPlayer = state.players[state.currentPlayerIndex];
  const isLocalTurn =
    state.phase === "playing" &&
    state.winnerId === null &&
    currentPlayer?.id === localPlayerId;

  const playableIds = isLocalTurn
    ? new Set(getPlayableCards(state, localPlayerId).map((c) => c.id))
    : new Set<string>();

  return {
    isOnline: false,
    roomId: null,
    isHost: true,
    localPlayerId,
    localSeat,
    opponents: rotateOpponentsForSeat(seats, 0),
    seats,
    phase: state.phase,
    stackingEnabled: state.stackingEnabled,
    activePlayerId: currentPlayer?.id ?? "",
    activeSuit: state.activeSuit,
    direction: state.direction,
    drawPileCount: state.drawPile.length,
    pendingDrawCount: state.pendingDrawCount,
    topDiscard: state.discardPile[state.discardPile.length - 1],
    pendingWild: state.pendingWild,
    pendingDrawnCardId: state.pendingDrawnCardId,
    skippedPlayerId: state.skippedPlayerId,
    vulnerableDoKiepPlayerId: state.vulnerableDoKiepPlayerId,
    turnNumber: state.turnNumber,
    winner: state.winnerId ? seats.find((s) => s.id === state.winnerId) ?? null : null,
    myHand: localEnginePlayer?.hand ?? [],
    playableIds,
    canPassTurn: canPassTurn(state, localPlayerId),
    showDoKiepButton: canCallDoKiep(state, localPlayerId),
    lastEvents: state.lastEvents,
    turnSecondsLeft: null,
  };
}

export function fromOnlineView(
  view: PublicRoomView,
  myPlayerId: string,
  turnSecondsLeft: number | null
): TableViewModel | null {
  const match = view.match;
  if (!match) return null;

  const seats: readonly TableSeat[] = view.seats;
  const localIdx = Math.max(
    0,
    seats.findIndex((s) => s.id === myPlayerId)
  );
  const localSeat = seats[localIdx];
  const currentSeat = seats[match.currentPlayerIndex];

  return {
    isOnline: true,
    roomId: view.roomId,
    isHost: view.hostId === myPlayerId,
    localPlayerId: myPlayerId,
    localSeat,
    opponents: rotateOpponentsForSeat(seats, localIdx),
    seats,
    phase: match.phase,
    stackingEnabled: match.stackingEnabled,
    activePlayerId: currentSeat?.id ?? "",
    activeSuit: match.activeSuit,
    direction: match.direction,
    drawPileCount: match.drawPileCount,
    pendingDrawCount: match.pendingDrawCount,
    topDiscard: match.topDiscard ?? undefined,
    pendingWild: match.pendingWild,
    pendingDrawnCardId: match.pendingDrawnCardId,
    skippedPlayerId: match.skippedPlayerId,
    vulnerableDoKiepPlayerId: match.vulnerableDoKiepPlayerId,
    turnNumber: match.turnNumber,
    winner: match.winnerId ? seats.find((s) => s.id === match.winnerId) ?? null : null,
    myHand: match.myHand,
    playableIds: new Set(match.playableCardIds),
    canPassTurn: match.canPassTurn,
    showDoKiepButton: match.canCallDoKiep,
    lastEvents: match.lastEvents,
    turnSecondsLeft,
  };
}
