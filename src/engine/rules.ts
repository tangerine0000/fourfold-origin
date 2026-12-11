import { shuffleWithSeed } from "./deck";
import type {
  Card,
  DrawReason,
  GameEvent,
  GameState,
  RuleModeHooks,
  TurnDirection,
} from "./types";

export function getNextPlayerIndex(
  currentIndex: number,
  direction: TurnDirection,
  playerCount: number,
  steps = 1
): number {
  return (((currentIndex + direction * steps) % playerCount) + playerCount) % playerCount;
}

export function canPlayCard(
  state: GameState,
  playerId: string,
  card: Card,
  hooks?: RuleModeHooks
): boolean {
  if (state.phase !== "playing" || state.winnerId !== null) return false;
  const current = state.players[state.currentPlayerIndex];
  if (!current || current.id !== playerId) return false;
  if (!current.hand.some((c) => c.id === card.id)) return false;
  if (state.pendingDrawnCardId !== null && card.id !== state.pendingDrawnCardId) {
    return false;
  }

  const hookResult = hooks?.onCanPlayCard?.(state, playerId, card);
  if (typeof hookResult === "boolean") {
    return hookResult;
  }

  if (state.pendingDrawCount > 0) {
    if (card.rank === "wild4") return true;
    if (card.rank !== "draw2") return false;
    const topDiscard = state.discardPile[state.discardPile.length - 1];
    if (!topDiscard) return false;
    if (topDiscard.rank === "draw2") return true;
    return card.suit === state.activeSuit;
  }

  if (card.suit === null) return true;
  if (card.suit === state.activeSuit) return true;

  const topDiscard = state.discardPile[state.discardPile.length - 1];
  return Boolean(topDiscard && card.rank === topDiscard.rank);
}

export function getPlayableCards(
  state: GameState,
  playerId: string,
  hooks?: RuleModeHooks
): readonly Card[] {
  const player = state.players.find((p) => p.id === playerId);
  if (!player) return [];
  return player.hand.filter((card) => canPlayCard(state, playerId, card, hooks));
}

export function canPassTurn(state: GameState, playerId: string): boolean {
  if (state.phase !== "playing" || state.winnerId !== null) return false;
  if (state.pendingDrawCount > 0 || state.pendingDrawnCardId === null) return false;
  const current = state.players[state.currentPlayerIndex];
  return Boolean(current && current.id === playerId);
}

export function canCallDoKiep(
  state: GameState,
  playerId: string,
  hooks?: RuleModeHooks
): boolean {
  if (state.phase !== "playing" || state.winnerId !== null) return false;
  const player = state.players.find((p) => p.id === playerId);
  if (!player || player.calledDoKiep) return false;

  if (player.hand.length === 1 && state.vulnerableDoKiepPlayerId === playerId) {
    return true;
  }

  const current = state.players[state.currentPlayerIndex];
  if (current?.id === playerId && player.hand.length === 2) {
    return getPlayableCards(state, playerId, hooks).length > 0;
  }

  return false;
}

export function callDoKiep(
  state: GameState,
  playerId: string,
  hooks?: RuleModeHooks
): GameState {
  if (!canCallDoKiep(state, playerId, hooks)) return state;

  return {
    ...state,
    players: state.players.map((p) =>
      p.id === playerId ? { ...p, calledDoKiep: true } : p
    ),
    vulnerableDoKiepPlayerId:
      state.vulnerableDoKiepPlayerId === playerId ? null : state.vulnerableDoKiepPlayerId,
    lastEvents: [{ type: "do_kiep_called", playerId }],
  };
}

export function drawCardsFromPile(
  drawPile: readonly Card[],
  discardPile: readonly Card[],
  count: number,
  rngState: number
): {
  readonly drawn: Card[];
  readonly drawPile: Card[];
  readonly discardPile: Card[];
  readonly rngState: number;
  readonly events: GameEvent[];
} {
  let nextDraw = [...drawPile];
  let nextDiscard = [...discardPile];
  let nextSeed = rngState;
  const drawn: Card[] = [];
  const events: GameEvent[] = [];

  for (let i = 0; i < count; i += 1) {
    if (nextDraw.length === 0) {
      if (nextDiscard.length <= 1) break;
      const topCard = nextDiscard[nextDiscard.length - 1];
      const recyclable = nextDiscard.slice(0, -1);
      const reshuffled = shuffleWithSeed(recyclable, nextSeed);
      nextDraw = reshuffled.cards;
      nextDiscard = topCard ? [topCard] : [];
      nextSeed = reshuffled.nextSeed;
      events.push({ type: "deck_reshuffled", count: nextDraw.length });
    }
    const card = nextDraw.shift();
    if (card) {
      drawn.push(card);
    }
  }

  return { drawn, drawPile: nextDraw, discardPile: nextDiscard, rngState: nextSeed, events };
}

export function applyDrawToPlayer(
  state: GameState,
  targetPlayerId: string,
  count: number,
  reason: DrawReason
): { readonly state: GameState; readonly events: GameEvent[] } {
  const pull = drawCardsFromPile(state.drawPile, state.discardPile, count, state.rngState);
  const events: GameEvent[] = [...pull.events];

  if (pull.drawn.length > 0) {
    events.push({ type: "cards_drawn", playerId: targetPlayerId, count: pull.drawn.length, reason });
  }

  const nextPlayers = state.players.map((p) =>
    p.id === targetPlayerId
      ? {
          ...p,
          hand: [...p.hand, ...pull.drawn],
          calledDoKiep: pull.drawn.length > 0 ? false : p.calledDoKiep,
        }
      : p
  );

  const clearedVulnerable =
    state.vulnerableDoKiepPlayerId === targetPlayerId && pull.drawn.length > 0
      ? null
      : state.vulnerableDoKiepPlayerId;

  return {
    state: {
      ...state,
      players: nextPlayers,
      drawPile: pull.drawPile,
      discardPile: pull.discardPile,
      rngState: pull.rngState,
      vulnerableDoKiepPlayerId: clearedVulnerable,
    },
    events,
  };
}

export function penalizeMissedDoKiep(state: GameState, targetPlayerId: string): GameState {
  if (state.phase !== "playing" || state.vulnerableDoKiepPlayerId !== targetPlayerId) {
    return state;
  }
  const target = state.players.find((p) => p.id === targetPlayerId);
  if (!target || target.hand.length !== 1 || target.calledDoKiep) {
    return state;
  }

  const { state: afterDraw, events } = applyDrawToPlayer(
    state,
    targetPlayerId,
    2,
    "do_kiep_penalty"
  );
  const penaltyCount = afterDraw.players.find((p) => p.id === targetPlayerId)?.hand.length ?? 1;
  const added = Math.max(0, penaltyCount - target.hand.length);
  const nextEvents: GameEvent[] = [
    ...events,
    { type: "do_kiep_penalty", playerId: targetPlayerId, penalty: added },
  ];

  return {
    ...afterDraw,
    vulnerableDoKiepPlayerId: null,
    lastEvents: nextEvents,
  };
}
