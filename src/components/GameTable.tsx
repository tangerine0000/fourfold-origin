import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getTheme, setTheme, type ThemeId } from "tabletop-ui";
import { isSoundMuted, playSound, setSoundMuted } from "tabletop-ui/audio";
import { Toast, type ToastVariant } from "tabletop-ui/react";
import {
  DEFAULT_PLAYER_COUNT,
  SUIT_LABELS_VI,
  callDoKiep,
  canCallDoKiep,
  chooseBotMove,
  chooseWildSuit,
  drawCard,
  getPlayableCards,
  penalizeMissedDoKiep,
  playCard,
  type GameState,
  type Suit,
} from "../engine";
import { isHapticsEnabled, setHapticsEnabled, triggerHaptic } from "../utils/haptics";
import { createDefaultVFXManager, type VFXManager, type VFXPoint } from "../vfx";
import { CardGalleryModal } from "./CardGalleryModal";
import { createDemoMatch } from "./demoMatch";
import { RulesModal, SettingsModal, VictoryModal } from "./GameModals";
import { PlayTable } from "./PlayTable";
import { PlayerHand } from "./PlayerHand";
import { TopBar } from "./TopBar";
import { WildSuitPicker } from "./WildSuitPicker";

interface ToastMessage {
  readonly id: number;
  readonly text: string;
  readonly variant: ToastVariant;
}

export function GameTable() {
  const [playerCount, setPlayerCount] = useState<number>(DEFAULT_PLAYER_COUNT);
  const [gameState, setGameState] = useState<GameState>(() =>
    createDemoMatch(DEFAULT_PLAYER_COUNT)
  );
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [themeId, setThemeId] = useState<ThemeId>(() => getTheme());
  const [muted, setMuted] = useState<boolean>(() => isSoundMuted());
  const [hapticsOn, setHapticsOn] = useState<boolean>(() => isHapticsEnabled());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [bannerText, setBannerText] = useState<string | null>(null);
  const [dimTable, setDimTable] = useState(false);
  const [hitDeltas, setHitDeltas] = useState<Readonly<Record<string, number>>>({});

  const vfxRef = useRef<VFXManager | null>(null);
  vfxRef.current ??= createDefaultVFXManager();

  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const seatElsRef = useRef<Map<string, HTMLElement>>(new Map());
  const drawPileElRef = useRef<HTMLButtonElement | null>(null);
  const discardElRef = useRef<HTMLDivElement | null>(null);
  const tableCenterElRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<Set<number>>(new Set());
  const toastSeqRef = useRef(0);
  const prevTurnKeyRef = useRef<string>("");
  const prevNeedsDrawRef = useRef<boolean>(false);

  const scheduleUiTimer = useCallback((ms: number, fn: () => void) => {
    const id = window.setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
  }, []);

  const clearUiTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current.clear();
  }, []);

  useEffect(() => {
    const manager = vfxRef.current;
    const handleResize = () => manager?.syncCanvasSize();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      clearUiTimers();
      manager?.dispose();
    };
  }, [clearUiTimers]);

  const bindCanvasRef = useCallback((el: HTMLCanvasElement | null) => {
    canvasElRef.current = el;
    vfxRef.current?.attachCanvas(el);
  }, []);

  const registerSeatRef = useCallback((playerId: string, el: HTMLDivElement | null) => {
    if (el) {
      seatElsRef.current.set(playerId, el);
    } else {
      seatElsRef.current.delete(playerId);
    }
  }, []);

  const setDrawPileRef = useCallback((el: HTMLButtonElement | null) => {
    drawPileElRef.current = el;
  }, []);

  const setDiscardRef = useCallback((el: HTMLDivElement | null) => {
    discardElRef.current = el;
  }, []);

  const setTableCenterRef = useCallback((el: HTMLDivElement | null) => {
    tableCenterElRef.current = el;
  }, []);

  const getElementAnchor = useCallback(
    (el: HTMLElement | null | undefined, fallback: VFXPoint): VFXPoint => {
      const canvas = canvasElRef.current;
      if (!el || !canvas) return fallback;
      const cRect = canvas.getBoundingClientRect();
      if (cRect.width <= 0 || cRect.height <= 0) return fallback;
      const rect = el.getBoundingClientRect();
      return [
        (rect.left + rect.width * 0.5 - cRect.left) / cRect.width,
        (rect.top + rect.height * 0.5 - cRect.top) / cRect.height,
      ];
    },
    []
  );

  const getPlayerAnchor = useCallback(
    (playerId: string | undefined): VFXPoint => {
      if (!playerId) return [0.5, 0.2];
      const fallback: VFXPoint = playerId === "human" ? [0.22, 0.78] : [0.5, 0.2];
      return getElementAnchor(seatElsRef.current.get(playerId), fallback);
    },
    [getElementAnchor]
  );

  const showToast = useCallback(
    (text: string, variant: ToastVariant = "neutral") => {
      toastSeqRef.current += 1;
      const nextId = toastSeqRef.current;
      setToast({ id: nextId, text, variant });
      scheduleUiTimer(2300, () => {
        setToast((curr) => (curr?.id === nextId ? null : curr));
      });
    },
    [scheduleUiTimer]
  );

  const showBanner = useCallback(
    (text: string, durationMs = 520, withDim = false) => {
      setBannerText(text);
      if (withDim) setDimTable(true);
      scheduleUiTimer(durationMs, () => {
        setBannerText((curr) => (curr === text ? null : curr));
        if (withDim) setDimTable(false);
      });
    },
    [scheduleUiTimer]
  );

  const pulseDelta = useCallback(
    (playerId: string, amount: number) => {
      setHitDeltas((prev) => ({ ...prev, [playerId]: amount }));
      scheduleUiTimer(650, () => {
        setHitDeltas((prev) => {
          const copy = { ...prev };
          delete copy[playerId];
          return copy;
        });
      });
    },
    [scheduleUiTimer]
  );

  const applyTransition = useCallback(
    (nextState: GameState) => {
      setGameState(nextState);
      const vfx = vfxRef.current;
      const tableOrigin = getElementAnchor(tableCenterElRef.current, [0.5, 0.43]);
      const discardOrigin = getElementAnchor(discardElRef.current, [0.6, 0.44]);

      for (const evt of nextState.lastEvents) {
        if (evt.type === "card_played") {
          if (evt.card.rank === "skip") {
            playSound("action");
            vfx?.trigger({
              kind: "skip",
              suit: evt.card.suit,
              origin: discardOrigin,
              target: getPlayerAnchor(evt.targetPlayerId),
            });
          } else if (evt.card.rank === "reverse") {
            playSound("action");
            showBanner("ĐẢO CỰC", 480);
            vfx?.trigger({ kind: "reverse", suit: evt.card.suit, origin: tableOrigin });
          } else if (evt.card.rank === "draw2") {
            playSound("alert");
            vfx?.trigger({
              kind: "draw2",
              suit: evt.card.suit,
              origin: discardOrigin,
              target: getPlayerAnchor(evt.targetPlayerId),
            });
            if (evt.targetPlayerId) pulseDelta(evt.targetPlayerId, 2);
            if (evt.targetPlayerId === "human") {
              triggerHaptic("draw2");
              showToast("Bạn bị Song Chưởng (+2 lá)!", "danger");
            }
          } else if (evt.card.rank === "wild4" && nextState.phase === "awaiting_suit") {
            showBanner("LINH BẠO", 520, true);
          } else {
            playSound("step");
          }
        } else if (evt.type === "suit_changed") {
          if (evt.via === "wild") {
            playSound("celebration");
            vfx?.trigger({ kind: "wild", suit: evt.suit, origin: tableOrigin });
            showToast(`Hoán Khí: chuyển sang hệ ${SUIT_LABELS_VI[evt.suit]}`);
          } else {
            const draw4Evt = nextState.lastEvents.find(
              (item) => item.type === "cards_drawn" && item.reason === "wild4"
            );
            const targetId = draw4Evt && "playerId" in draw4Evt ? draw4Evt.playerId : undefined;
            playSound("urgent");
            showBanner("LINH BẠO", 560, true);
            vfx?.trigger({
              kind: "wild4",
              suit: evt.suit,
              origin: tableOrigin,
              target: getPlayerAnchor(targetId),
            });
            if (targetId) pulseDelta(targetId, 4);
            if (targetId === "human") {
              triggerHaptic("wild4");
              showToast(`Linh Bạo! Bạn rút 4 lá · Hệ ${SUIT_LABELS_VI[evt.suit]}`, "danger");
            }
          }
        } else if (evt.type === "do_kiep_called") {
          const caller = nextState.players.find((p) => p.id === evt.playerId);
          playSound("celebration");
          showBanner("ĐỘ KIẾP!", 520);
          showToast(`${caller?.name ?? "Người chơi"} hô Độ Kiếp!`, "good");
        } else if (evt.type === "do_kiep_penalty") {
          const target = nextState.players.find((p) => p.id === evt.playerId);
          playSound("alert");
          triggerHaptic("draw2");
          pulseDelta(evt.playerId, evt.penalty);
          showToast(`Độ Kiếp Thất Bại — ${target?.name ?? "Người chơi"} +2 lá!`, "danger");
        } else if (evt.type === "game_won") {
          playSound("win");
          triggerHaptic("wild4");
          showBanner("VIÊN MÃN!", 650);
        }
      }
    },
    [getElementAnchor, getPlayerAnchor, pulseDelta, showBanner, showToast]
  );

  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const humanPlayer = gameState.players[0];
  const opponents = useMemo(() => gameState.players.slice(1), [gameState.players]);
  const isHumanTurn =
    gameState.phase === "playing" && currentPlayer?.id === "human" && gameState.winnerId === null;

  const playableIds = useMemo(() => {
    if (!isHumanTurn) return new Set<string>();
    return new Set(getPlayableCards(gameState, "human").map((c) => c.id));
  }, [gameState, isHumanTurn]);

  const needsHumanDraw = isHumanTurn && playableIds.size === 0;
  const showDoKiepButton =
    gameState.phase === "playing" &&
    (humanPlayer?.hand.length ?? 0) === 1 &&
    gameState.vulnerableDoKiepPlayerId === "human" &&
    !humanPlayer?.calledDoKiep;

  // Trigger turn-focus Canvas 2D pulse when active seat changes
  useEffect(() => {
    if (gameState.phase !== "playing" || !currentPlayer) return;
    const turnKey = `${gameState.turnNumber}:${currentPlayer.id}`;
    if (prevTurnKeyRef.current === turnKey) return;
    prevTurnKeyRef.current = turnKey;
    vfxRef.current?.trigger({
      kind: "turn",
      suit: gameState.activeSuit,
      target: getPlayerAnchor(currentPlayer.id),
    });
  }, [currentPlayer, gameState.activeSuit, gameState.phase, gameState.turnNumber, getPlayerAnchor]);

  // Trigger draw-prompt Canvas 2D pulse when human must draw
  useEffect(() => {
    if (needsHumanDraw && !prevNeedsDrawRef.current) {
      vfxRef.current?.trigger({
        kind: "draw_prompt",
        suit: gameState.activeSuit,
        origin: getElementAnchor(drawPileElRef.current, [0.42, 0.48]),
      });
    }
    prevNeedsDrawRef.current = needsHumanDraw;
  }, [gameState.activeSuit, getElementAnchor, needsHumanDraw]);

  useEffect(() => {
    if (gameState.phase !== "playing" || !currentPlayer?.isBot) return;

    const delayMs = gameState.vulnerableDoKiepPlayerId === "human" ? 2400 : 640;
    const timerId = window.setTimeout(() => {
      const action = chooseBotMove(gameState, currentPlayer.id);
      if (action.type === "penalize_do_kiep") {
        applyTransition(penalizeMissedDoKiep(gameState, action.targetPlayerId));
      } else if (action.type === "call_do_kiep") {
        applyTransition(callDoKiep(gameState, currentPlayer.id));
      } else if (action.type === "play") {
        applyTransition(playCard(gameState, currentPlayer.id, action.cardId, action.chosenSuit));
      } else {
        applyTransition(drawCard(gameState, currentPlayer.id));
      }
    }, delayMs);

    return () => window.clearTimeout(timerId);
  }, [applyTransition, currentPlayer, gameState]);

  function startMatch(nextCount: number) {
    clearUiTimers();
    prevTurnKeyRef.current = "";
    prevNeedsDrawRef.current = false;
    setSelectedCardId(null);
    setToast(null);
    setBannerText(null);
    setDimTable(false);
    setHitDeltas({});
    setSettingsOpen(false);
    setPlayerCount(nextCount);
    setGameState(createDemoMatch(nextCount));
    playSound("confirm");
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
    if (!isHumanTurn) return;
    setSelectedCardId(null);
    triggerHaptic("tap");
    applyTransition(drawCard(gameState, "human"));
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
    setTheme(nextTheme);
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
          <Toast variant={toast.variant} onClose={() => setToast(null)}>
            {toast.text}
          </Toast>
        </div>
      ) : null}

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
        vulnerablePlayerId={gameState.vulnerableDoKiepPlayerId}
        hitDeltas={hitDeltas}
        activeSuit={gameState.activeSuit}
        direction={gameState.direction}
        drawPileCount={gameState.drawPile.length}
        topDiscard={topDiscard}
        canHumanDraw={isHumanTurn}
        needsHumanDraw={needsHumanDraw}
        bannerText={bannerText}
        dimTable={dimTable}
        onDrawCard={handleDrawHumanCard}
        onCatchDoKiep={handleCatchDoKiep}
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
        isHumanTurn={isHumanTurn}
        showDoKiepButton={showDoKiepButton}
        humanCalledDoKiep={Boolean(humanPlayer?.calledDoKiep)}
        humanDelta={hitDeltas.human}
        registerSeatRef={registerSeatRef}
        onSelectCard={handleSelectCard}
        onPlayCard={handlePlayHumanCard}
        onCallDoKiep={handleCallDoKiep}
      />

      <WildSuitPicker
        open={gameState.phase === "awaiting_suit" && gameState.pendingWild?.playerId === "human"}
        isWild4={gameState.pendingWild?.card.rank === "wild4"}
        onPickSuit={handlePickWildSuit}
      />

      <VictoryModal
        open={gameState.phase === "finished"}
        winner={winner}
        players={gameState.players}
        turnNumber={gameState.turnNumber}
        onNewGame={() => startMatch(playerCount)}
      />

      <SettingsModal
        open={settingsOpen}
        playerCount={playerCount}
        themeId={themeId}
        muted={muted}
        hapticsOn={hapticsOn}
        onClose={() => setSettingsOpen(false)}
        onChangePlayerCount={(nextCount) => startMatch(nextCount)}
        onToggleTheme={handleToggleTheme}
        onToggleMute={handleToggleMute}
        onToggleHaptics={handleToggleHaptics}
        onRestart={() => startMatch(playerCount)}
      />

      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />

      <CardGalleryModal open={galleryOpen} onClose={() => setGalleryOpen(false)} />
    </main>
  );
}
