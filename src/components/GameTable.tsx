import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ThemeId } from "tabletop-ui";
import { isSoundMuted, playSound, setSoundMuted } from "tabletop-ui/audio";
import { Toast } from "tabletop-ui/react";
import {
  DEFAULT_PLAYER_COUNT,
  callDoKiep,
  canCallDoKiep,
  canPassTurn,
  chooseBotMove,
  chooseWildSuit,
  createGame,
  createPlayersForCount,
  drawCard,
  getPlayableCards,
  passTurn,
  penalizeMissedDoKiep,
  playCard,
  type GameState,
  type Suit,
} from "../engine";
import { isHapticsEnabled, setHapticsEnabled, triggerHaptic } from "../utils/haptics";
import { AvatarPickerModal } from "./AvatarPickerModal";
import { CardGalleryModal } from "./CardGalleryModal";
import { RulesModal, SettingsModal, VictoryModal } from "./GameModals";
import { LobbyScreen } from "./LobbyScreen";
import { PlayTable } from "./PlayTable";
import { PlayerHand } from "./PlayerHand";
import { loadStoredProfile, saveStoredProfile } from "./profilePrefs";
import { loadStoredStacking, saveStoredStacking } from "./rulePrefs";
import { applyAndSaveTheme, loadStoredTheme } from "./themePrefs";
import { TopBar } from "./TopBar";
import { useTableFeedback } from "./useTableFeedback";
import { WildSuitPicker } from "./WildSuitPicker";

type ScreenView = "lobby" | "playing";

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

export function GameTable() {
  const initialProfile = useMemo(() => loadStoredProfile(), []);
  const initialStacking = useMemo(() => loadStoredStacking(), []);
  const [screen, setScreen] = useState<ScreenView>("lobby");
  const [playerCount, setPlayerCount] = useState<number>(DEFAULT_PLAYER_COUNT);
  const [playerName, setPlayerName] = useState<string>(initialProfile.name);
  const [playerAvatarId, setPlayerAvatarId] = useState<string>(initialProfile.avatarId);
  const [stackingEnabled, setStackingEnabled] = useState<boolean>(initialStacking);
  const [gameState, setGameState] = useState<GameState>(() =>
    createMatchState(
      DEFAULT_PLAYER_COUNT,
      initialProfile.name,
      initialProfile.avatarId,
      initialStacking
    )
  );
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [themeId, setThemeId] = useState<ThemeId>(() => loadStoredTheme());
  const [muted, setMuted] = useState<boolean>(() => isSoundMuted());
  const [hapticsOn, setHapticsOn] = useState<boolean>(() => isHapticsEnabled());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);

  const prevNeedsDrawRef = useRef<boolean>(false);

  const {
    toast,
    bannerText,
    dimTable,
    hitDeltas,
    bindCanvasRef,
    registerSeatRef,
    setDrawPileRef,
    setDiscardRef,
    setTableCenterRef,
    dispatchEvents,
    triggerDrawPrompt,
    resetFeedback,
    dismissToast,
  } = useTableFeedback();

  useEffect(() => {
    applyAndSaveTheme(themeId);
  }, [themeId]);

  useEffect(() => {
    return () => {
      prevNeedsDrawRef.current = false;
    };
  }, []);

  const applyTransition = useCallback(
    (nextState: GameState) => {
      setGameState(nextState);
      dispatchEvents(nextState);
    },
    [dispatchEvents]
  );

  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const humanPlayer = gameState.players[0];
  const opponents = useMemo(() => gameState.players.slice(1), [gameState.players]);
  const isHumanTurn =
    screen === "playing" &&
    gameState.phase === "playing" &&
    currentPlayer?.id === "human" &&
    gameState.winnerId === null;

  const playableIds = useMemo(() => {
    if (!isHumanTurn) return new Set<string>();
    return new Set(getPlayableCards(gameState, "human").map((c) => c.id));
  }, [gameState, isHumanTurn]);

  const canHumanPass = screen === "playing" && canPassTurn(gameState, "human");
  const canHumanDraw = isHumanTurn && !canHumanPass;
  const needsHumanDraw = canHumanDraw && playableIds.size === 0;
  const showDoKiepButton = screen === "playing" && canCallDoKiep(gameState, "human");
  const catchableOpponent =
    screen === "playing" &&
    gameState.phase === "playing" &&
    gameState.vulnerableDoKiepPlayerId &&
    gameState.vulnerableDoKiepPlayerId !== "human"
      ? gameState.players.find((p) => p.id === gameState.vulnerableDoKiepPlayerId) ?? null
      : null;

  useEffect(() => {
    if (screen !== "playing") {
      prevNeedsDrawRef.current = false;
      return;
    }
    if (needsHumanDraw && !prevNeedsDrawRef.current) {
      triggerDrawPrompt(gameState.activeSuit);
    }
    prevNeedsDrawRef.current = needsHumanDraw;
  }, [gameState.activeSuit, needsHumanDraw, screen, triggerDrawPrompt]);

  useEffect(() => {
    if (
      screen !== "playing" ||
      settingsOpen ||
      rulesOpen ||
      galleryOpen ||
      avatarPickerOpen ||
      gameState.phase !== "playing" ||
      !currentPlayer?.isBot
    ) {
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
        applyTransition(penalizeMissedDoKiep(gameState, action.targetPlayerId));
      } else if (action.type === "call_do_kiep") {
        applyTransition(callDoKiep(gameState, currentPlayer.id));
      } else if (action.type === "play") {
        applyTransition(playCard(gameState, currentPlayer.id, action.cardId, action.chosenSuit));
      } else if (action.type === "pass") {
        applyTransition(passTurn(gameState, currentPlayer.id));
      } else {
        applyTransition(drawCard(gameState, currentPlayer.id));
      }
    }, delayMs);

    return () => window.clearTimeout(timerId);
  }, [
    applyTransition,
    avatarPickerOpen,
    currentPlayer,
    galleryOpen,
    gameState,
    rulesOpen,
    screen,
    settingsOpen,
  ]);

  function startMatch(nextCount: number) {
    resetFeedback();
    prevNeedsDrawRef.current = false;
    saveStoredProfile({ name: playerName, avatarId: playerAvatarId });
    saveStoredStacking(stackingEnabled);
    setSelectedCardId(null);
    setSettingsOpen(false);
    setRulesOpen(false);
    setGalleryOpen(false);
    setAvatarPickerOpen(false);
    setPlayerCount(nextCount);
    setGameState(createMatchState(nextCount, playerName, playerAvatarId, stackingEnabled));
    setScreen("playing");
    playSound("confirm");
    triggerHaptic("tap");
  }

  function handleReturnToLobby() {
    resetFeedback();
    prevNeedsDrawRef.current = false;
    setSelectedCardId(null);
    setSettingsOpen(false);
    setRulesOpen(false);
    setGalleryOpen(false);
    setAvatarPickerOpen(false);
    setScreen("lobby");
    playSound("step");
  }

  function handleChangePlayerName(nextName: string) {
    setPlayerName(nextName);
    saveStoredProfile({ name: nextName, avatarId: playerAvatarId });
  }

  function handleChangePlayerAvatar(nextAvatarId: string) {
    setPlayerAvatarId(nextAvatarId);
    saveStoredProfile({ name: playerName, avatarId: nextAvatarId });
    playSound("step");
    triggerHaptic("tap");
  }

  function handleToggleStacking(nextEnabled: boolean) {
    saveStoredStacking(nextEnabled);
    setStackingEnabled(nextEnabled);
    playSound("step");
    triggerHaptic("tap");
  }

  function handleSelectCard(cardId: string | null) {
    setSelectedCardId(cardId);
    if (cardId) {
      triggerHaptic("tap");
      playSound("step");
    }
  }

  function handlePlayHumanCard(cardId: string) {
    if (!isHumanTurn) return;
    setSelectedCardId(null);
    triggerHaptic("tap");
    applyTransition(playCard(gameState, "human", cardId));
  }

  function handleDrawHumanCard() {
    if (!canHumanDraw) return;
    setSelectedCardId(null);
    triggerHaptic("tap");
    applyTransition(drawCard(gameState, "human"));
  }

  function handlePassHumanTurn() {
    if (!canHumanPass) return;
    setSelectedCardId(null);
    triggerHaptic("tap");
    applyTransition(passTurn(gameState, "human"));
  }

  function handleCallDoKiep() {
    if (!canCallDoKiep(gameState, "human")) return;
    triggerHaptic("tap");
    applyTransition(callDoKiep(gameState, "human"));
  }

  function handleCatchDoKiep(targetPlayerId: string) {
    triggerHaptic("tap");
    applyTransition(penalizeMissedDoKiep(gameState, targetPlayerId));
  }

  function handlePickWildSuit(suit: Suit) {
    triggerHaptic("tap");
    applyTransition(chooseWildSuit(gameState, "human", suit));
  }

  function handleToggleMute(nextMuted: boolean) {
    setSoundMuted(nextMuted);
    setMuted(nextMuted);
  }

  function handleToggleHaptics(nextEnabled: boolean) {
    setHapticsEnabled(nextEnabled);
    setHapticsOn(nextEnabled);
    if (nextEnabled) triggerHaptic("tap");
  }

  function handleToggleTheme() {
    const nextTheme: ThemeId = themeId === "saigon" ? "jade-imperial" : "saigon";
    applyAndSaveTheme(nextTheme);
    setThemeId(nextTheme);
    playSound("confirm");
    triggerHaptic("tap");
  }

  const topDiscard = gameState.discardPile[gameState.discardPile.length - 1];
  const winner = gameState.winnerId
    ? gameState.players.find((p) => p.id === gameState.winnerId) ?? null
    : null;

  return (
    <main className="game-shell">
      <canvas ref={bindCanvasRef} className="tl-vfx-canvas" aria-hidden="true" />

      {toast ? (
        <div className="tl-toast-dock">
          <Toast variant={toast.variant} closeLabel="Đóng" onClose={dismissToast}>
            {toast.text}
          </Toast>
        </div>
      ) : null}

      {screen === "lobby" ? (
        <LobbyScreen
          playerCount={playerCount}
          playerName={playerName}
          playerAvatarId={playerAvatarId}
          themeId={themeId}
          muted={muted}
          hapticsOn={hapticsOn}
          stackingEnabled={stackingEnabled}
          onChangePlayerCount={setPlayerCount}
          onChangePlayerName={handleChangePlayerName}
          onChangePlayerAvatar={handleChangePlayerAvatar}
          onOpenAvatarPicker={() => setAvatarPickerOpen(true)}
          onToggleTheme={handleToggleTheme}
          onToggleMute={handleToggleMute}
          onToggleHaptics={handleToggleHaptics}
          onToggleStacking={handleToggleStacking}
          onOpenGallery={() => setGalleryOpen(true)}
          onOpenRules={() => setRulesOpen(true)}
          onStartGame={() => startMatch(playerCount)}
        />
      ) : (
        <>
          <TopBar
            playerCount={playerCount}
            muted={muted}
            onToggleMute={() => handleToggleMute(!muted)}
            onOpenGallery={() => setGalleryOpen(true)}
            onOpenRules={() => setRulesOpen(true)}
            onOpenSettings={() => setSettingsOpen(true)}
          />

          <PlayTable
            opponents={opponents}
            activePlayerId={currentPlayer?.id ?? ""}
            skippedPlayerId={gameState.skippedPlayerId}
            hitDeltas={hitDeltas}
            activeSuit={gameState.activeSuit}
            direction={gameState.direction}
            drawPileCount={gameState.drawPile.length}
            pendingDrawCount={gameState.pendingDrawCount}
            topDiscard={topDiscard}
            canHumanDraw={canHumanDraw}
            needsHumanDraw={needsHumanDraw}
            bannerText={bannerText}
            dimTable={dimTable}
            onDrawCard={handleDrawHumanCard}
            registerSeatRef={registerSeatRef}
            drawPileRef={setDrawPileRef}
            discardRef={setDiscardRef}
            tableCenterRef={setTableCenterRef}
          />

          <PlayerHand
            humanPlayer={humanPlayer}
            cards={humanPlayer?.hand ?? []}
            playableIds={playableIds}
            selectedCardId={selectedCardId}
            highlightCardId={gameState.pendingDrawnCardId}
            isHumanTurn={isHumanTurn}
            showDoKiepButton={showDoKiepButton}
            needsDraw={needsHumanDraw}
            canPassTurn={canHumanPass}
            pendingDrawCount={gameState.pendingDrawCount}
            catchableOpponent={catchableOpponent}
            humanCalledDoKiep={Boolean(humanPlayer?.calledDoKiep)}
            humanDelta={hitDeltas.human}
            registerSeatRef={registerSeatRef}
            onSelectCard={handleSelectCard}
            onPlayCard={handlePlayHumanCard}
            onDrawCard={handleDrawHumanCard}
            onCallDoKiep={handleCallDoKiep}
            onPassTurn={handlePassHumanTurn}
            onCatchDoKiep={handleCatchDoKiep}
          />

          <WildSuitPicker
            open={gameState.phase === "awaiting_suit" && gameState.pendingWild?.playerId === "human"}
            isWild4={gameState.pendingWild?.card.rank === "wild4"}
            pendingDrawCount={gameState.pendingDrawCount}
            stackingEnabled={gameState.stackingEnabled}
            onPickSuit={handlePickWildSuit}
          />

          <VictoryModal
            open={gameState.phase === "finished"}
            winner={winner}
            players={gameState.players}
            turnNumber={gameState.turnNumber}
            onNewGame={() => startMatch(playerCount)}
            onReturnToLobby={handleReturnToLobby}
          />

          <SettingsModal
            open={settingsOpen}
            playerCount={playerCount}
            stackingEnabled={gameState.stackingEnabled}
            themeId={themeId}
            muted={muted}
            hapticsOn={hapticsOn}
            onClose={() => setSettingsOpen(false)}
            onToggleTheme={handleToggleTheme}
            onToggleMute={handleToggleMute}
            onToggleHaptics={handleToggleHaptics}
            onRestart={() => startMatch(playerCount)}
            onReturnToLobby={handleReturnToLobby}
          />
        </>
      )}

      <AvatarPickerModal
        open={avatarPickerOpen}
        selectedAvatarId={playerAvatarId}
        onSelectAvatar={handleChangePlayerAvatar}
        onClose={() => setAvatarPickerOpen(false)}
      />

      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />

      <CardGalleryModal open={galleryOpen} onClose={() => setGalleryOpen(false)} />
    </main>
  );
}
