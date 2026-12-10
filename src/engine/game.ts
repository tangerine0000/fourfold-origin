import { SUITS, createClassicDeck, shuffleWithSeed } from "./deck";
import {
  applyDrawToPlayer,
  callDoKiep,
  canCallDoKiep,
  canPassTurn,
  canPlayCard,
  getNextPlayerIndex,
  getPlayableCards,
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

export {
  callDoKiep,
  canCallDoKiep,
  canPassTurn,
  canPlayCard,
  getNextPlayerIndex,
  getPlayableCards,
  penalizeMissedDoKiep,
};

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;
export const DEFAULT_PLAYER_COUNT = 4;

export const PLAYER_ROSTER: readonly PlayerConfig[] = [
  { id: "human", name: "Bạn", isBot: false, avatarId: "dragon" },
  { id: "bot-phung", name: "Hỏa Phụng", isBot: true, avatarId: "rooster" },
  { id: "bot-lan", name: "Ngọc Lân", isBot: true, avatarId: "tiger" },
  { id: "bot-quy", name: "Huyền Quy", isBot: true, avatarId: "turtle" },
  { id: "bot-tho", name: "Ngọc Thố", isBot: true, avatarId: "rabbit" },
  { id: "bot-ly", name: "Kim Lý", isBot: true, avatarId: "koi" },
];

export const DEFAULT_PLAYERS: readonly PlayerConfig[] = PLAYER_ROSTER.slice(
  0,
  DEFAULT_PLAYER_COUNT
);

export interface HumanProfileOptions {
  readonly name?: string;
  readonly avatarId?: string;
}

const FALLBACK_BOT_AVATARS: readonly string[] = [
  "dragon",
  "buffalo",
  "cat",
  "frog",
  "shiba",
  "duck",
];

export function createPlayersForCount(
  count: number,
  humanProfile?: HumanProfileOptions
): readonly PlayerConfig[] {
  const clamped = Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, Math.round(count)));
  const sliced = PLAYER_ROSTER.slice(0, clamped);
  const humanDefault = sliced[0];
  if (!humanDefault) return sliced;

  const trimmedName = humanProfile?.name?.trim().slice(0, 18);
  const humanName = trimmedName && trimmedName.length > 0 ? trimmedName : humanDefault.name;
  const trimmedAvatar = humanProfile?.avatarId?.trim();
  const humanAvatar =
    trimmedAvatar && trimmedAvatar.length > 0 ? trimmedAvatar : humanDefault.avatarId;

  const usedAvatars = new Set<string>([humanAvatar]);
  return sliced.map((seat, idx) => {
    if (idx === 0) {
      return { ...seat, name: humanName, avatarId: humanAvatar };
    }
    let nextAvatar = seat.avatarId;
    if (usedAvatars.has(nextAvatar)) {
      const replacement = FALLBACK_BOT_AVATARS.find((id) => !usedAvatars.has(id));
      if (replacement) nextAvatar = replacement;
    }
    usedAvatars.add(nextAvatar);
    return nextAvatar === seat.avatarId ? seat : { ...seat, avatarId: nextAvatar };
  });
}

export interface CreateGameOptions {
  readonly seed?: number;
  readonly mode?: GameMode;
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
    phase: "playing",
    players,
    currentPlayerIndex: 0,
    direction: 1,
    drawPile,
    discardPile: [startCard],
    activeSuit,
    pendingWild: null,
    pendingDrawnCardId: null,
    skippedPlayerId: null,
    vulnerableDoKiepPlayerId: null,
    turnNumber: 1,
    winnerId: null,
    lastEvents: [{ type: "game_started" }],
    rngState: shuffled.nextSeed,
  };

  return options.hooks?.onTurnStart ? options.hooks.onTurnStart(initialState) : initialState;
}

function resolveWildSelection(
  state: GameState,
  playerId: string,
  card: Card,
  suit: Suit,
  prefixEvents: readonly GameEvent[],
  hooks?: RuleModeHooks
): GameState {
  const playerCount = state.players.length;
  const via = card.rank === "wild4" ? "wild4" : "wild";
  const baseEvents: GameEvent[] = [
    ...prefixEvents,
    { type: "suit_changed", playerId, suit, via },
  ];

  if (via === "wild") {
    const nextIdx = getNextPlayerIndex(state.currentPlayerIndex, state.direction, playerCount, 1);
    let nextState: GameState = {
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
    if (hooks?.onCardPlayed) {
      nextState = hooks.onCardPlayed(nextState, playerId, card);
    }
    return hooks?.onTurnStart ? hooks.onTurnStart(nextState) : nextState;
  }

  const targetIdx = getNextPlayerIndex(state.currentPlayerIndex, state.direction, playerCount, 1);
  const target = state.players[targetIdx];
  if (!target) return state;

  const { state: afterDraw, events: drawEvents } = applyDrawToPlayer(
    state,
    target.id,
    4,
    "wild4"
  );
  const nextIdx = getNextPlayerIndex(state.currentPlayerIndex, state.direction, playerCount, 2);
  let nextState: GameState = {
    ...afterDraw,
    phase: "playing",
    activeSuit: suit,
    pendingWild: null,
    pendingDrawnCardId: null,
    skippedPlayerId: target.id,
    currentPlayerIndex: nextIdx,
    turnNumber: state.turnNumber + 1,
    lastEvents: [
      ...baseEvents,
      ...drawEvents,
      { type: "turn_skipped", sourcePlayerId: playerId, targetPlayerId: target.id },
    ],
  };

  if (hooks?.onCardPlayed) {
    nextState = hooks.onCardPlayed(nextState, playerId, card);
  }
  return hooks?.onTurnStart ? hooks.onTurnStart(nextState) : nextState;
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
    let nextState: GameState = {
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
    if (hooks?.onCardPlayed) nextState = hooks.onCardPlayed(nextState, playerId, card);
    return hooks?.onTurnStart ? hooks.onTurnStart(nextState) : nextState;
  }

  if (card.rank === "reverse") {
    const nextDir: TurnDirection = state.direction === 1 ? -1 : 1;
    const steps = playerCount === 2 ? 2 : 1;
    const skippedTarget =
      playerCount === 2
        ? state.players[getNextPlayerIndex(currentIdx, nextDir, playerCount, 1)]
        : undefined;
    const nextIdx = getNextPlayerIndex(currentIdx, nextDir, playerCount, steps);

    let nextState: GameState = {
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
    if (hooks?.onCardPlayed) nextState = hooks.onCardPlayed(nextState, playerId, card);
    return hooks?.onTurnStart ? hooks.onTurnStart(nextState) : nextState;
  }

  if (card.rank === "draw2") {
    const targetIdx = getNextPlayerIndex(currentIdx, state.direction, playerCount, 1);
    const target = state.players[targetIdx];
    if (!target) return state;

    const { state: afterDraw, events: drawEvents } = applyDrawToPlayer(
      baseState,
      target.id,
      2,
      "draw2"
    );
    const nextIdx = getNextPlayerIndex(currentIdx, state.direction, playerCount, 2);
    let nextState: GameState = {
      ...afterDraw,
      activeSuit: cardSuit,
      skippedPlayerId: target.id,
      currentPlayerIndex: nextIdx,
      turnNumber: state.turnNumber + 1,
      lastEvents: [
        { type: "card_played", playerId, card, targetPlayerId: target.id },
        ...drawEvents,
        { type: "turn_skipped", sourcePlayerId: playerId, targetPlayerId: target.id },
      ],
    };
    if (hooks?.onCardPlayed) nextState = hooks.onCardPlayed(nextState, playerId, card);
    return hooks?.onTurnStart ? hooks.onTurnStart(nextState) : nextState;
  }

  const nextIdx = getNextPlayerIndex(currentIdx, state.direction, playerCount, 1);
  let nextState: GameState = {
    ...baseState,
    activeSuit: cardSuit,
    currentPlayerIndex: nextIdx,
    turnNumber: state.turnNumber + 1,
    lastEvents: [{ type: "card_played", playerId, card }],
  };
  if (hooks?.onCardPlayed) nextState = hooks.onCardPlayed(nextState, playerId, card);
  return hooks?.onTurnStart ? hooks.onTurnStart(nextState) : nextState;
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
