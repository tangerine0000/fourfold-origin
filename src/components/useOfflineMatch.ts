import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_PLAYER_COUNT,
  callDoKiep,
  chooseBotMove,
  chooseWildSuit,
  createGame,
  createPlayersForCount,
  drawCard,
  passTurn,
  penalizeMissedDoKiep,
  playCard,
  type GameState,
  type Suit,
} from "../engine";

export interface UseOfflineMatchOptions {
  readonly active: boolean;
  readonly modalPaused: boolean;
  readonly initialName: string;
  readonly initialAvatarId: string;
  readonly initialStacking: boolean;
  readonly onTransition: (nextState: GameState) => void;
}

function createMatchState(
  count: number,
  name: string,
  avatarId: string,
  stackingEnabled: boolean
): GameState {
  const seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
  return createGame({
    seed,
    stackingEnabled,
    players: createPlayersForCount(count, { name, avatarId }),
  });
}

export function useOfflineMatch({
  active,
  modalPaused,
  initialName,
  initialAvatarId,
  initialStacking,
  onTransition,
}: UseOfflineMatchOptions) {
  const [playerCount, setPlayerCount] = useState<number>(DEFAULT_PLAYER_COUNT);
  const [gameState, setGameState] = useState<GameState>(() =>
    createMatchState(DEFAULT_PLAYER_COUNT, initialName, initialAvatarId, initialStacking)
  );

  const commit = useCallback(
    (nextState: GameState) => {
      setGameState(nextState);
      onTransition(nextState);
    },
    [onTransition]
  );

  useEffect(() => {
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (!active || modalPaused || gameState.phase !== "playing" || !currentPlayer?.isBot) {
      return;
    }

    const hasWild4Event = gameState.lastEvents.some(
      (evt) => evt.type === "suit_changed" && evt.via === "wild4"
    );
    const hasDraw2Event = gameState.lastEvents.some(
      (evt) => evt.type === "card_played" && evt.card.rank === "draw2"
    );
    const hasStackPenaltyEvent = gameState.lastEvents.some(
      (evt) => evt.type === "cards_drawn" && evt.reason === "stack_penalty"
    );
    const baseDelayMs = hasWild4Event
      ? 2600
      : hasDraw2Event
        ? 1900
        : hasStackPenaltyEvent
          ? 1100
          : 640;
    const delayMs =
      gameState.vulnerableDoKiepPlayerId !== null ? Math.max(2400, baseDelayMs) : baseDelayMs;

    const timerId = window.setTimeout(() => {
      const action = chooseBotMove(gameState, currentPlayer.id);
      if (action.type === "penalize_do_kiep") {
        commit(penalizeMissedDoKiep(gameState, action.targetPlayerId));
      } else if (action.type === "call_do_kiep") {
        commit(callDoKiep(gameState, currentPlayer.id));
      } else if (action.type === "play") {
        commit(playCard(gameState, currentPlayer.id, action.cardId, action.chosenSuit));
      } else if (action.type === "pass") {
        commit(passTurn(gameState, currentPlayer.id));
      } else {
        commit(drawCard(gameState, currentPlayer.id));
      }
    }, delayMs);

    return () => window.clearTimeout(timerId);
  }, [active, commit, gameState, modalPaused]);

  const startOfflineMatch = useCallback(
    (nextCount: number, name: string, avatarId: string, stackingEnabled: boolean) => {
      setPlayerCount(nextCount);
      setGameState(createMatchState(nextCount, name, avatarId, stackingEnabled));
    },
    []
  );

  const playCardHuman = useCallback(
    (cardId: string) => commit(playCard(gameState, "human", cardId)),
    [commit, gameState]
  );
  const drawCardHuman = useCallback(
    () => commit(drawCard(gameState, "human")),
    [commit, gameState]
  );
  const passTurnHuman = useCallback(
    () => commit(passTurn(gameState, "human")),
    [commit, gameState]
  );
  const callDoKiepHuman = useCallback(
    () => commit(callDoKiep(gameState, "human")),
    [commit, gameState]
  );
  const catchDoKiepHuman = useCallback(
    (targetPlayerId: string) => commit(penalizeMissedDoKiep(gameState, targetPlayerId)),
    [commit, gameState]
  );
  const pickWildSuitHuman = useCallback(
    (suit: Suit) => commit(chooseWildSuit(gameState, "human", suit)),
    [commit, gameState]
  );

  return {
    playerCount,
    setPlayerCount,
    gameState,
    startOfflineMatch,
    playCardHuman,
    drawCardHuman,
    passTurnHuman,
    callDoKiepHuman,
    catchDoKiepHuman,
    pickWildSuitHuman,
  };
}
