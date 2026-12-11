import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ThemeId } from "tabletop-ui";
import { isSoundMuted, playSound, setSoundMuted } from "tabletop-ui/audio";
import type { GameState, Suit } from "../engine";
import { getStoredSessionToken, useRoomSession } from "../net";
import { isHapticsEnabled, setHapticsEnabled, triggerHaptic } from "../utils/haptics";
import { loadStoredProfile, saveStoredProfile } from "./profilePrefs";
import { loadStoredStacking, saveStoredStacking } from "./rulePrefs";
import { fromOfflineState, fromOnlineView } from "./tableAdapter";
import { applyAndSaveTheme, loadStoredTheme } from "./themePrefs";
import { useOfflineMatch } from "./useOfflineMatch";
import { useTableFeedback } from "./useTableFeedback";

export function useGameController() {
  const initialProfile = useMemo(() => loadStoredProfile(), []);
  const initialStacking = useMemo(() => loadStoredStacking(), []);
  const [playerName, setPlayerName] = useState<string>(initialProfile.name);
  const [playerAvatarId, setPlayerAvatarId] = useState<string>(initialProfile.avatarId);
  const [stackingEnabled, setStackingEnabled] = useState<boolean>(initialStacking);
  const [offlinePlaying, setOfflinePlaying] = useState(false);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [themeId, setThemeId] = useState<ThemeId>(() => loadStoredTheme());
  const [muted, setMuted] = useState<boolean>(() => isSoundMuted());
  const [hapticsOn, setHapticsOn] = useState<boolean>(() => isHapticsEnabled());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [liveTurnSeconds, setLiveTurnSeconds] = useState<number | null>(null);

  const prevNeedsDrawRef = useRef(false);
  const didAutoRejoinRef = useRef(false);
  const lastDispatchedRevRef = useRef(0);
  const lastToastErrorSeqRef = useRef(0);

  const roomSession = useRoomSession();
  const feedback = useTableFeedback();
  const { dispatchEvents, showToast, triggerDrawPrompt, resetFeedback } = feedback;

  const handleOfflineTransition = useCallback(
    (nextState: GameState) => dispatchEvents(nextState, "human"),
    [dispatchEvents]
  );

  const modalPaused = settingsOpen || rulesOpen || galleryOpen || avatarPickerOpen;
  const offline = useOfflineMatch({
    active: offlinePlaying && !roomSession.roomId,
    modalPaused,
    initialName: initialProfile.name,
    initialAvatarId: initialProfile.avatarId,
    initialStacking,
    onTransition: handleOfflineTransition,
  });

  useEffect(() => {
    applyAndSaveTheme(themeId);
  }, [themeId]);

  useEffect(() => {
    if (didAutoRejoinRef.current) return;
    didAutoRejoinRef.current = true;
    const roomFromUrl = roomSession.initialRoomFromUrl;
    if (roomFromUrl && getStoredSessionToken(roomFromUrl)) {
      void roomSession.joinRoom(roomFromUrl, initialProfile.name, initialProfile.avatarId);
    }
  }, [initialProfile.avatarId, initialProfile.name, roomSession]);

  const isOnlineMatch = Boolean(
    roomSession.roomId &&
      roomSession.view?.isGameStarted &&
      roomSession.view.match &&
      roomSession.playerId
  );
  const isWaitingRoom = Boolean(roomSession.roomId && !isOnlineMatch);
  const isPlaying = isOnlineMatch || offlinePlaying;

  useEffect(() => {
    const view = roomSession.view;
    if (!view || !view.isGameStarted || !view.match || !roomSession.playerId) {
      lastDispatchedRevRef.current = view?.stateRev ?? 0;
      setLiveTurnSeconds(null);
      return;
    }

    setLiveTurnSeconds(view.turnSecondsLeft);
    if (view.stateRev > lastDispatchedRevRef.current) {
      const prevRev = lastDispatchedRevRef.current;
      lastDispatchedRevRef.current = view.stateRev;
      if (prevRev > 0 && view.match.lastEvents.length > 0) {
        dispatchEvents(
          {
            players: view.seats,
            phase: view.match.phase,
            pendingDrawnCardId: view.match.pendingDrawnCardId,
            lastEvents: view.match.lastEvents,
          },
          roomSession.playerId
        );
      }
    }
  }, [dispatchEvents, roomSession.playerId, roomSession.view]);

  const matchPhase = roomSession.view?.match?.phase;
  const hasTurnTimer = roomSession.view?.turnSecondsLeft !== null;
  const matchStateRev = roomSession.view?.stateRev ?? 0;

  useEffect(() => {
    if (
      !isOnlineMatch ||
      (matchPhase !== "playing" && matchPhase !== "awaiting_suit") ||
      !hasTurnTimer
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setLiveTurnSeconds((prev) => (prev !== null && prev > 0 ? prev - 1 : prev));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasTurnTimer, isOnlineMatch, matchPhase, matchStateRev]);

  useEffect(() => {
    if (
      isOnlineMatch &&
      roomSession.error &&
      roomSession.errorSeq > lastToastErrorSeqRef.current
    ) {
      lastToastErrorSeqRef.current = roomSession.errorSeq;
      showToast(roomSession.error, "danger");
    }
  }, [isOnlineMatch, roomSession.error, roomSession.errorSeq, showToast]);

  const tableModel = useMemo(() => {
    if (isOnlineMatch && roomSession.view && roomSession.playerId) {
      return fromOnlineView(roomSession.view, roomSession.playerId, liveTurnSeconds);
    }
    if (offlinePlaying) return fromOfflineState(offline.gameState);
    return null;
  }, [
    isOnlineMatch,
    liveTurnSeconds,
    offline.gameState,
    offlinePlaying,
    roomSession.playerId,
    roomSession.view,
  ]);

  const isHumanTurn = Boolean(
    tableModel &&
      tableModel.phase === "playing" &&
      tableModel.activePlayerId === tableModel.localPlayerId &&
      tableModel.winner === null
  );
  const canHumanPass = Boolean(tableModel?.canPassTurn);
  const canHumanDraw = isHumanTurn && !canHumanPass;
  const needsHumanDraw = Boolean(tableModel && canHumanDraw && tableModel.playableIds.size === 0);
  const catchableOpponent =
    tableModel &&
    tableModel.phase === "playing" &&
    tableModel.vulnerableDoKiepPlayerId &&
    tableModel.vulnerableDoKiepPlayerId !== tableModel.localPlayerId
      ? tableModel.seats.find((s) => s.id === tableModel.vulnerableDoKiepPlayerId) ?? null
      : null;

  useEffect(() => {
    if (!isPlaying || !tableModel) {
      prevNeedsDrawRef.current = false;
      return;
    }
    if (needsHumanDraw && !prevNeedsDrawRef.current) {
      triggerDrawPrompt(tableModel.activeSuit);
    }
    prevNeedsDrawRef.current = needsHumanDraw;
  }, [isPlaying, needsHumanDraw, tableModel, triggerDrawPrompt]);

  function closeAllModals() {
    setSelectedCardId(null);
    setSettingsOpen(false);
    setRulesOpen(false);
    setGalleryOpen(false);
    setAvatarPickerOpen(false);
  }

  function startOffline() {
    resetFeedback();
    prevNeedsDrawRef.current = false;
    saveStoredProfile({ name: playerName, avatarId: playerAvatarId });
    saveStoredStacking(stackingEnabled);
    closeAllModals();
    offline.startOfflineMatch(offline.playerCount, playerName, playerAvatarId, stackingEnabled);
    setOfflinePlaying(true);
    playSound("confirm");
    triggerHaptic("tap");
  }

  function createOnlineRoom(maxPlayers: number) {
    resetFeedback();
    prevNeedsDrawRef.current = false;
    saveStoredProfile({ name: playerName, avatarId: playerAvatarId });
    saveStoredStacking(stackingEnabled);
    closeAllModals();
    setOfflinePlaying(false);
    offline.setPlayerCount(maxPlayers);
    roomSession.createRoom(playerName, playerAvatarId, maxPlayers, stackingEnabled);
    playSound("confirm");
    triggerHaptic("tap");
  }

  function joinOnlineRoom(code: string) {
    resetFeedback();
    prevNeedsDrawRef.current = false;
    saveStoredProfile({ name: playerName, avatarId: playerAvatarId });
    closeAllModals();
    setOfflinePlaying(false);
    void roomSession.joinRoom(code, playerName, playerAvatarId);
    playSound("confirm");
    triggerHaptic("tap");
  }

  function leaveOnlineRoom() {
    resetFeedback();
    prevNeedsDrawRef.current = false;
    closeAllModals();
    setOfflinePlaying(false);
    roomSession.leaveRoom();
    playSound("step");
  }

  function returnToLobbyOrWaiting() {
    resetFeedback();
    prevNeedsDrawRef.current = false;
    closeAllModals();
    if (isOnlineMatch) {
      roomSession.send({ type: "ReturnToWaitingRoom" });
    } else {
      setOfflinePlaying(false);
    }
    playSound("step");
  }

  function startRematchOrNewOffline() {
    resetFeedback();
    prevNeedsDrawRef.current = false;
    closeAllModals();
    if (isOnlineMatch) {
      roomSession.send({ type: "Rematch" });
    } else {
      offline.startOfflineMatch(offline.playerCount, playerName, playerAvatarId, stackingEnabled);
    }
    playSound("confirm");
  }

  function changePlayerName(nextName: string) {
    setPlayerName(nextName);
    saveStoredProfile({ name: nextName, avatarId: playerAvatarId });
  }

  function changePlayerAvatar(nextAvatarId: string) {
    setPlayerAvatarId(nextAvatarId);
    saveStoredProfile({ name: playerName, avatarId: nextAvatarId });
    if (isWaitingRoom) {
      roomSession.send({ type: "SelectAvatar", payload: { avatarId: nextAvatarId } });
    }
    playSound("step");
    triggerHaptic("tap");
  }

  function selectCard(cardId: string | null) {
    setSelectedCardId(cardId);
    if (cardId) {
      triggerHaptic("tap");
      playSound("step");
    }
  }

  function playSelectedCard(cardId: string) {
    if (!isHumanTurn || !tableModel) return;
    setSelectedCardId(null);
    triggerHaptic("tap");
    if (tableModel.isOnline) {
      roomSession.send({ type: "PlayCard", payload: { cardId } });
    } else {
      offline.playCardHuman(cardId);
    }
  }

  function drawTopCard() {
    if (!canHumanDraw || !tableModel) return;
    setSelectedCardId(null);
    triggerHaptic("tap");
    if (tableModel.isOnline) roomSession.send({ type: "DrawCard" });
    else offline.drawCardHuman();
  }

  function passCurrentTurn() {
    if (!canHumanPass || !tableModel) return;
    setSelectedCardId(null);
    triggerHaptic("tap");
    if (tableModel.isOnline) roomSession.send({ type: "PassTurn" });
    else offline.passTurnHuman();
  }

  function callDoKiepNow() {
    if (!tableModel?.showDoKiepButton) return;
    triggerHaptic("tap");
    if (tableModel.isOnline) roomSession.send({ type: "CallDoKiep" });
    else offline.callDoKiepHuman();
  }

  function catchDoKiep(targetPlayerId: string) {
    if (!tableModel) return;
    triggerHaptic("tap");
    if (tableModel.isOnline) {
      roomSession.send({ type: "CatchDoKiep", payload: { targetPlayerId } });
    } else {
      offline.catchDoKiepHuman(targetPlayerId);
    }
  }

  function pickWildSuit(suit: Suit) {
    if (!tableModel) return;
    triggerHaptic("tap");
    if (tableModel.isOnline) roomSession.send({ type: "ChooseWildSuit", payload: { suit } });
    else offline.pickWildSuitHuman(suit);
  }

  function toggleMute(nextMuted: boolean) {
    setSoundMuted(nextMuted);
    setMuted(nextMuted);
  }

  function toggleHaptics(nextEnabled: boolean) {
    setHapticsEnabled(nextEnabled);
    setHapticsOn(nextEnabled);
    if (nextEnabled) triggerHaptic("tap");
  }

  function toggleStacking(nextEnabled: boolean) {
    saveStoredStacking(nextEnabled);
    setStackingEnabled(nextEnabled);
    playSound("step");
    triggerHaptic("tap");
  }

  function toggleTheme() {
    const nextTheme: ThemeId = themeId === "saigon" ? "jade-imperial" : "saigon";
    applyAndSaveTheme(nextTheme);
    setThemeId(nextTheme);
    playSound("confirm");
    triggerHaptic("tap");
  }

  return {
    playerName,
    playerAvatarId,
    themeId,
    muted,
    hapticsOn,
    stackingEnabled,
    settingsOpen,
    setSettingsOpen,
    rulesOpen,
    setRulesOpen,
    galleryOpen,
    setGalleryOpen,
    avatarPickerOpen,
    setAvatarPickerOpen,
    selectedCardId,
    roomSession,
    offlinePlayerCount: offline.playerCount,
    setOfflinePlayerCount: offline.setPlayerCount,
    isWaitingRoom,
    tableModel,
    isHumanTurn,
    canHumanPass,
    canHumanDraw,
    needsHumanDraw,
    catchableOpponent,
    feedback,
    startOffline,
    createOnlineRoom,
    joinOnlineRoom,
    leaveOnlineRoom,
    returnToLobbyOrWaiting,
    startRematchOrNewOffline,
    changePlayerName,
    changePlayerAvatar,
    selectCard,
    playSelectedCard,
    drawTopCard,
    passCurrentTurn,
    callDoKiepNow,
    catchDoKiep,
    pickWildSuit,
    toggleMute,
    toggleHaptics,
    toggleStacking,
    toggleTheme,
  };
}
