import { SUITS, nextRandom } from "./deck";
import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  PLAYER_ROSTER,
  callDoKiep,
  canCallDoKiep,
  createGame,
  drawCard,
  getNextPlayerIndex,
  getPlayableCards,
  passTurn,
  penalizeMissedDoKiep,
  playCard,
} from "./game";
import type { Card, GameState, RuleModeHooks, Suit } from "./types";

export type BotAction =
  | { readonly type: "penalize_do_kiep"; readonly targetPlayerId: string }
  | { readonly type: "call_do_kiep" }
  | { readonly type: "play"; readonly cardId: string; readonly chosenSuit?: Suit }
  | { readonly type: "draw" }
  | { readonly type: "pass" };

export function choosePreferredSuit(hand: readonly Card[]): Suit {
  const counts: Record<Suit, number> = {
    long: 0,
    phung: 0,
    lan: 0,
    quy: 0,
  };

  for (const card of hand) {
    if (card.suit !== null) {
      counts[card.suit] += 1;
    }
  }

  let bestSuit: Suit = "long";
  let bestCount = -1;
  for (const suit of SUITS) {
    if (counts[suit] > bestCount) {
      bestCount = counts[suit];
      bestSuit = suit;
    }
  }
  return bestSuit;
}

function cardScore(card: Card, nextOpponentCards: number, suitCounts: Record<Suit, number>): number {
  const urgentDefense = nextOpponentCards <= 2;

  if (urgentDefense) {
    if (card.rank === "draw2") return 95;
    if (card.rank === "wild4") return 90;
    if (card.rank === "skip") return 85;
    if (card.rank === "reverse") return 80;
  }

  if (card.suit === null) {
    return card.rank === "wild" ? 18 : 10;
  }

  const suitBonus = suitCounts[card.suit] * 3;
  if (typeof card.rank === "number") {
    return 55 + suitBonus + card.rank;
  }
  if (card.rank === "skip" || card.rank === "reverse") return 46 + suitBonus;
  return 42 + suitBonus;
}

export function chooseBotMove(
  state: GameState,
  botId: string,
  hooks?: RuleModeHooks
): BotAction {
  if (state.phase !== "playing" || state.winnerId !== null) {
    return { type: "draw" };
  }

  if (state.vulnerableDoKiepPlayerId && state.vulnerableDoKiepPlayerId !== botId) {
    return { type: "penalize_do_kiep", targetPlayerId: state.vulnerableDoKiepPlayerId };
  }

  const current = state.players[state.currentPlayerIndex];
  if (!current || current.id !== botId) {
    return { type: "draw" };
  }

  if (canCallDoKiep(state, botId, hooks)) {
    const roll = nextRandom(state.rngState ^ state.turnNumber).value;
    if (roll < 0.85) {
      return { type: "call_do_kiep" };
    }
  }

  const playable = getPlayableCards(state, botId, hooks);
  if (playable.length === 0) {
    return state.pendingDrawnCardId !== null ? { type: "pass" } : { type: "draw" };
  }

  const nextIdx = getNextPlayerIndex(state.currentPlayerIndex, state.direction, state.players.length, 1);
  const nextOpponentCards = state.players[nextIdx]?.hand.length ?? 7;

  const suitCounts: Record<Suit, number> = { long: 0, phung: 0, lan: 0, quy: 0 };
  for (const c of current.hand) {
    if (c.suit !== null) suitCounts[c.suit] += 1;
  }

  let bestCard = playable[0];
  let bestScore = -1;
  for (const candidate of playable) {
    const score = cardScore(candidate, nextOpponentCards, suitCounts);
    if (score > bestScore) {
      bestScore = score;
      bestCard = candidate;
    }
  }

  if (!bestCard) {
    return state.pendingDrawnCardId !== null ? { type: "pass" } : { type: "draw" };
  }

  if (bestCard.rank === "wild" || bestCard.rank === "wild4") {
    const remaining = current.hand.filter((c) => c.id !== bestCard.id);
    return {
      type: "play",
      cardId: bestCard.id,
      chosenSuit: choosePreferredSuit(remaining),
    };
  }

  return { type: "play", cardId: bestCard.id };
}

export function simulateGame(
  seed: number,
  maxTurns = 400,
  playerCount = 4,
  stackingEnabled = true
): {
  readonly winnerId: string | null;
  readonly turns: number;
  readonly totalCards: number;
  readonly maxStack: number;
  readonly stackChains: number;
} {
  const clampedCount = Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, Math.round(playerCount)));
  const botPlayers = PLAYER_ROSTER.slice(0, clampedCount).map((p, idx) => ({
    ...p,
    id: `bot-${idx}`,
    isBot: true,
  }));

  let state = createGame({
    seed,
    stackingEnabled,
    players: botPlayers,
  });

  let maxStack = 0;
  let stackChains = 0;
  let guard = 0;
  while (state.phase !== "finished" && guard < maxTurns * 2) {
    guard += 1;
    const current = state.players[state.currentPlayerIndex];
    if (!current) break;

    const action = chooseBotMove(state, current.id);
    if (action.type === "penalize_do_kiep") {
      state = penalizeMissedDoKiep(state, action.targetPlayerId);
    } else if (action.type === "call_do_kiep") {
      state = callDoKiep(state, current.id);
    } else if (action.type === "play") {
      state = playCard(state, current.id, action.cardId, action.chosenSuit);
    } else if (action.type === "pass") {
      state = passTurn(state, current.id);
    } else {
      state = drawCard(state, current.id);
    }

    for (const evt of state.lastEvents) {
      if (evt.type === "draw_stacked") {
        if (evt.total > maxStack) maxStack = evt.total;
        if (evt.total > evt.added) stackChains += 1;
      }
    }
  }

  const totalCards =
    state.drawPile.length +
    state.discardPile.length +
    state.players.reduce((sum, p) => sum + p.hand.length, 0);

  return {
    winnerId: state.winnerId,
    turns: state.turnNumber,
    totalCards,
    maxStack,
    stackChains,
  };
}
