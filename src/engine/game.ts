import { SUITS, createClassicDeck, shuffleWithSeed } from "./deck";
import { DEFAULT_PLAYERS } from "./roster";
import {
  applyDrawToPlayer,
  canPassTurn,
  canPlayCard,
  getNextPlayerIndex,
  penalizeMissedDoKiep,
} from "./rules";
import type {
  Card,
  GameEvent,
  GameMode,
  GameState,
  PlayerConfig,
  PlayerState,
  RuleModeHooks,
  Suit,
  TurnDirection,
} from "./types";

export * from "./roster";
export {
  callDoKiep,
  canCallDoKiep,
  canPassTurn,
  canPlayCard,
  getNextPlayerIndex,
  getPlayableCards,
  penalizeMissedDoKiep,
} from "./rules";

export interface CreateGameOptions {
  readonly seed?: number;
  readonly mode?: GameMode;
  readonly stackingEnabled?: boolean;
  readonly players?: readonly PlayerConfig[];
  readonly hooks?: RuleModeHooks;
}

export function createGame(options: CreateGameOptions = {}): GameState {
  const seed = options.seed ?? 1082026;
  const playersConfig = options.players ?? DEFAULT_PLAYERS;
  if (playersConfig.length < 2) {
    throw new Error("Tứ Linh Quy Nguyên requires at least 2 players.");
  }

  const mode = options.hooks?.mode ?? options.mode ?? "classic";
  const stackingEnabled = options.stackingEnabled ?? true;
  const shuffled = shuffleWithSeed(createClassicDeck(), seed);
  let cursor = 0;

  const players: PlayerState[] = playersConfig.map((cfg) => {
    const hand = shuffled.cards.slice(cursor, cursor + 7);
    cursor += 7;
    return {
      id: cfg.id,
      name: cfg.name,
      isBot: cfg.isBot,
      avatarId: cfg.avatarId,
      hand,
      calledDoKiep: false,
    };
  });

  const remaining = shuffled.cards.slice(cursor);
  const startIdx = remaining.findIndex((c) => c.suit !== null && typeof c.rank === "number");
  const resolvedIdx = startIdx >= 0 ? startIdx : 0;
  const startCard = remaining[resolvedIdx];
  if (!startCard) {
    throw new Error("Unable to initialize starting discard card.");
  }

  const drawPile = [
    ...remaining.slice(resolvedIdx + 1),
    ...remaining.slice(0, resolvedIdx),
  ];
  const activeSuit: Suit = startCard.suit ?? SUITS[0] ?? "long";

  const initialState: GameState = {
    mode,
    stackingEnabled,
    phase: "playing",
    players,
    currentPlayerIndex: 0,
    direction: 1,
    drawPile,
    discardPile: [startCard],
    activeSuit,
    pendingWild: null,
    pendingDrawnCardId: null,
    pendingDrawCount: 0,
    skippedPlayerId: null,
    vulnerableDoKiepPlayerId: null,
    turnNumber: 1,
    winnerId: null,
    lastEvents: [{ type: "game_started" }],
    rngState: shuffled.nextSeed,
  };

  return options.hooks?.onTurnStart ? options.hooks.onTurnStart(initialState) : initialState;
}

function finalizePlayedTurn(
  state: GameState,
  playerId: string,
  card: Card,
  hooks?: RuleModeHooks
): GameState {
  const afterCard = hooks?.onCardPlayed ? hooks.onCardPlayed(state, playerId, card) : state;
  return hooks?.onTurnStart ? hooks.onTurnStart(afterCard) : afterCard;
}

function resolveDrawAttack(
  state: GameState,
  playerId: string,
  card: Card,
  suit: Suit,
  amount: 2 | 4,
  reason: "draw2" | "wild4",
  leadEvents: readonly GameEvent[],
  hooks?: RuleModeHooks
): GameState {
  const playerCount = state.players.length;
  const targetIdx = getNextPlayerIndex(state.currentPlayerIndex, state.direction, playerCount, 1);
  const target = state.players[targetIdx];
  if (!target) return state;

  if (state.stackingEnabled) {
    const nextPendingDraw = state.pendingDrawCount + amount;
    const nextState: GameState = {
      ...state,
      phase: "playing",
      activeSuit: suit,
      pendingWild: null,
      pendingDrawnCardId: null,
      pendingDrawCount: nextPendingDraw,
      skippedPlayerId: null,
      currentPlayerIndex: targetIdx,
      turnNumber: state.turnNumber + 1,
      lastEvents: [
        ...leadEvents,
        {
          type: "draw_stacked",
          playerId,
          added: amount,
          total: nextPendingDraw,
          targetPlayerId: target.id,
        },
      ],
    };
    return finalizePlayedTurn(nextState, playerId, card, hooks);
  }

  const { state: afterDraw, events: drawEvents } = applyDrawToPlayer(state, target.id, amount, reason);
  const nextIdx = getNextPlayerIndex(state.currentPlayerIndex, state.direction, playerCount, 2);
  const nextState: GameState = {
    ...afterDraw,
    phase: "playing",
    activeSuit: suit,
    pendingWild: null,
    pendingDrawnCardId: null,
    skippedPlayerId: target.id,
    currentPlayerIndex: nextIdx,
    turnNumber: state.turnNumber + 1,
    lastEvents: [
      ...leadEvents,
      ...drawEvents,
      { type: "turn_skipped", sourcePlayerId: playerId, targetPlayerId: target.id },
    ],
  };
  return finalizePlayedTurn(nextState, playerId, card, hooks);
}

function resolveWildSelection(
  state: GameState,
  playerId: string,
  card: Card,
  suit: Suit,
  prefixEvents: readonly GameEvent[],
  hooks?: RuleModeHooks
): GameState {
  const via = card.rank === "wild4" ? "wild4" : "wild";
  const baseEvents: GameEvent[] = [
    ...prefixEvents,
    { type: "suit_changed", playerId, suit, via },
  ];

  if (via === "wild") {
    const nextIdx = getNextPlayerIndex(
      state.currentPlayerIndex,
      state.direction,
      state.players.length,
      1
    );
    const nextState: GameState = {
      ...state,
      phase: "playing",
      activeSuit: suit,
      pendingWild: null,
      pendingDrawnCardId: null,
      skippedPlayerId: null,
      currentPlayerIndex: nextIdx,
      turnNumber: state.turnNumber + 1,
      lastEvents: baseEvents,
    };
    return finalizePlayedTurn(nextState, playerId, card, hooks);
  }

  return resolveDrawAttack(state, playerId, card, suit, 4, "wild4", baseEvents, hooks);
}

export function playCard(
  state: GameState,
  playerId: string,
  cardId: string,
  chosenSuit?: Suit,
  hooks?: RuleModeHooks
): GameState {
  if (state.phase !== "playing" || state.winnerId !== null) return state;

  const currentIdx = state.currentPlayerIndex;
  const player = state.players[currentIdx];
  if (!player || player.id !== playerId) return state;

  const card = player.hand.find((c) => c.id === cardId);
  if (!card || !canPlayCard(state, playerId, card, hooks)) return state;

  const remainingHand = player.hand.filter((c) => c.id !== cardId);
  if (remainingHand.length === 0 && state.vulnerableDoKiepPlayerId === playerId) {
    return penalizeMissedDoKiep(state, playerId);
  }

  const nextDoKiep = remainingHand.length === 1 ? player.calledDoKiep : false;
  const nextVulnerable =
    remainingHand.length === 1 && !player.calledDoKiep ? playerId : null;

  const baseState: GameState = {
    ...state,
    players: state.players.map((p) =>
      p.id === playerId ? { ...p, hand: remainingHand, calledDoKiep: nextDoKiep } : p
    ),
    discardPile: [...state.discardPile, card],
    pendingDrawnCardId: null,
    skippedPlayerId: null,
    vulnerableDoKiepPlayerId: nextVulnerable,
  };

  if (remainingHand.length === 0) {
    let wonState: GameState = {
      ...baseState,
      phase: "finished",
      winnerId: playerId,
      activeSuit: card.suit ?? chosenSuit ?? state.activeSuit,
      pendingWild: null,
      pendingDrawCount: 0,
      vulnerableDoKiepPlayerId: null,
      lastEvents: [
        { type: "card_played", playerId, card },
        { type: "game_won", winnerId: playerId },
      ],
    };
    if (hooks?.onCardPlayed) {
      wonState = hooks.onCardPlayed(wonState, playerId, card);
    }
    return hooks?.onRoundEnd ? hooks.onRoundEnd(wonState) : wonState;
  }

  if (card.rank === "wild" || card.rank === "wild4") {
    const targetIdx = getNextPlayerIndex(currentIdx, state.direction, state.players.length, 1);
    const targetId = card.rank === "wild4" ? state.players[targetIdx]?.id : undefined;
    const playEvent: GameEvent = { type: "card_played", playerId, card, targetPlayerId: targetId };

    if (chosenSuit !== undefined) {
      return resolveWildSelection(baseState, playerId, card, chosenSuit, [playEvent], hooks);
    }

    return {
      ...baseState,
      phase: "awaiting_suit",
      pendingWild: { playerId, card },
      lastEvents: [playEvent],
    };
  }

  const cardSuit: Suit = card.suit ?? state.activeSuit;
  const playerCount = state.players.length;

  if (card.rank === "skip") {
    const targetIdx = getNextPlayerIndex(currentIdx, state.direction, playerCount, 1);
    const target = state.players[targetIdx];
    const nextIdx = getNextPlayerIndex(currentIdx, state.direction, playerCount, 2);
    const nextState: GameState = {
      ...baseState,
      activeSuit: cardSuit,
      skippedPlayerId: target?.id ?? null,
      currentPlayerIndex: nextIdx,
      turnNumber: state.turnNumber + 1,
      lastEvents: [
        { type: "card_played", playerId, card, targetPlayerId: target?.id },
        ...(target
          ? [{ type: "turn_skipped" as const, sourcePlayerId: playerId, targetPlayerId: target.id }]
          : []),
      ],
    };
    return finalizePlayedTurn(nextState, playerId, card, hooks);
  }

  if (card.rank === "reverse") {
    const nextDir: TurnDirection = state.direction === 1 ? -1 : 1;
    const steps = playerCount === 2 ? 2 : 1;
    const skippedTarget =
      playerCount === 2
        ? state.players[getNextPlayerIndex(currentIdx, nextDir, playerCount, 1)]
        : undefined;
    const nextIdx = getNextPlayerIndex(currentIdx, nextDir, playerCount, steps);

    const nextState: GameState = {
      ...baseState,
      activeSuit: cardSuit,
      direction: nextDir,
      skippedPlayerId: skippedTarget?.id ?? null,
      currentPlayerIndex: nextIdx,
      turnNumber: state.turnNumber + 1,
      lastEvents: [
        { type: "card_played", playerId, card, targetPlayerId: skippedTarget?.id },
        { type: "direction_reversed", playerId, direction: nextDir },
        ...(skippedTarget
          ? [{ type: "turn_skipped" as const, sourcePlayerId: playerId, targetPlayerId: skippedTarget.id }]
          : []),
      ],
    };
    return finalizePlayedTurn(nextState, playerId, card, hooks);
  }

  if (card.rank === "draw2") {
    const targetIdx = getNextPlayerIndex(currentIdx, state.direction, playerCount, 1);
    const target = state.players[targetIdx];
    if (!target) return state;

    return resolveDrawAttack(
      baseState,
      playerId,
      card,
      cardSuit,
      2,
      "draw2",
      [{ type: "card_played", playerId, card, targetPlayerId: target.id }],
      hooks
    );
  }

  const nextIdx = getNextPlayerIndex(currentIdx, state.direction, playerCount, 1);
  const nextState: GameState = {
    ...baseState,
    activeSuit: cardSuit,
    currentPlayerIndex: nextIdx,
    turnNumber: state.turnNumber + 1,
    lastEvents: [{ type: "card_played", playerId, card }],
  };
  return finalizePlayedTurn(nextState, playerId, card, hooks);
}

export function chooseWildSuit(
  state: GameState,
  playerId: string,
  suit: Suit,
  hooks?: RuleModeHooks
): GameState {
  if (
    state.phase !== "awaiting_suit" ||
    state.pendingWild === null ||
    state.pendingWild.playerId !== playerId
  ) {
    return state;
  }

  return resolveWildSelection(state, playerId, state.pendingWild.card, suit, [], hooks);
}

export function drawCard(
  state: GameState,
  playerId: string,
  hooks?: RuleModeHooks
): GameState {
  if (
    state.phase !== "playing" ||
    state.winnerId !== null ||
    state.pendingDrawnCardId !== null
  ) {
    return state;
  }

  const current = state.players[state.currentPlayerIndex];
  if (!current || current.id !== playerId) return state;

  const working: GameState =
    state.vulnerableDoKiepPlayerId && state.vulnerableDoKiepPlayerId !== playerId
      ? { ...state, vulnerableDoKiepPlayerId: null }
      : state;

  if (working.pendingDrawCount > 0) {
    const { state: afterPenalty, events: penaltyEvents } = applyDrawToPlayer(
      working,
      playerId,
      working.pendingDrawCount,
      "stack_penalty"
    );
    const nextIdx = getNextPlayerIndex(
      working.currentPlayerIndex,
      working.direction,
      working.players.length,
      1
    );
    const nextState: GameState = {
      ...afterPenalty,
      pendingDrawCount: 0,
      pendingDrawnCardId: null,
      skippedPlayerId: null,
      currentPlayerIndex: nextIdx,
      turnNumber: working.turnNumber + 1,
      lastEvents: penaltyEvents,
    };
    return hooks?.onTurnStart ? hooks.onTurnStart(nextState) : nextState;
  }

  const { state: afterDraw, events: drawEvents } = applyDrawToPlayer(
    working,
    playerId,
    1,
    "draw"
  );

  const updatedPlayer = afterDraw.players[working.currentPlayerIndex];
  const drawnCard =
    updatedPlayer && updatedPlayer.hand.length > current.hand.length
      ? updatedPlayer.hand[updatedPlayer.hand.length - 1]
      : undefined;

  const probeState: GameState = {
    ...afterDraw,
    pendingDrawnCardId: null,
    skippedPlayerId: null,
  };

  if (drawnCard && canPlayCard(probeState, playerId, drawnCard, hooks)) {
    return {
      ...probeState,
      pendingDrawnCardId: drawnCard.id,
      lastEvents: drawEvents,
    };
  }

  const nextIdx = getNextPlayerIndex(
    working.currentPlayerIndex,
    working.direction,
    working.players.length,
    1
  );

  const nextState: GameState = {
    ...probeState,
    currentPlayerIndex: nextIdx,
    turnNumber: working.turnNumber + 1,
    lastEvents: drawEvents,
  };

  return hooks?.onTurnStart ? hooks.onTurnStart(nextState) : nextState;
}

export function passTurn(
  state: GameState,
  playerId: string,
  hooks?: RuleModeHooks
): GameState {
  if (!canPassTurn(state, playerId)) return state;

  const nextIdx = getNextPlayerIndex(
    state.currentPlayerIndex,
    state.direction,
    state.players.length,
    1
  );

  const nextState: GameState = {
    ...state,
    pendingDrawnCardId: null,
    skippedPlayerId: null,
    currentPlayerIndex: nextIdx,
    turnNumber: state.turnNumber + 1,
    lastEvents: [{ type: "turn_passed", playerId }],
  };

  return hooks?.onTurnStart ? hooks.onTurnStart(nextState) : nextState;
}
