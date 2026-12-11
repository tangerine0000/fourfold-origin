import { useCallback, useEffect, useRef, useState } from "react";
import { MIN_PLAYERS } from "../engine";
import {
  isValidRoomCode,
  type ClientMessage,
  type PublicRoomView,
  type ServerMessage,
} from "../protocol";
import { buildRoomWsUrl, fetchRoomSummary, fetchServerConfig } from "./roomHttp";
import {
  clearStoredSessionToken,
  getStoredSessionToken,
  parseRoomQueryParam,
  saveStoredSessionToken,
  setUrlRoom,
} from "./roomStorage";

export type SocketStatus = "disconnected" | "connecting" | "connected";

export interface RoomSessionState {
  readonly status: SocketStatus;
  readonly isConnecting: boolean;
  readonly serverAvailable: boolean;
  readonly devEnv: boolean;
  readonly minPlayers: number;
  readonly initialRoomFromUrl: string | null;
  readonly roomId: string | null;
  readonly playerId: string | null;
  readonly view: PublicRoomView | null;
  readonly error: string | null;
  readonly errorSeq: number;
}

const RECONNECT_BACKOFF_MS = [500, 1_000, 2_000, 4_000, 8_000] as const;

export function useRoomSession() {
  const wsRef = useRef<WebSocket | null>(null);
  const intentionalCloseRef = useRef(false);
  const reconnectTimerRef = useRef<number | null>(null);
  const reconnectAttemptRef = useRef(0);
  const joinedThisConnRef = useRef(false);
  const hasJoinedSessionRef = useRef(false);
  const activeRoomRef = useRef("");
  const playerNameRef = useRef("Bạn");
  const avatarIdRef = useRef("dragon");
  const pendingCreateConfigRef = useRef<{
    readonly maxPlayers: number;
    readonly stackingEnabled: boolean;
  } | null>(null);
  const lastStateRevRef = useRef(0);
  const errorSeqRef = useRef(0);

  const [state, setState] = useState<RoomSessionState>(() => ({
    status: "disconnected",
    isConnecting: false,
    serverAvailable: true,
    devEnv: false,
    minPlayers: MIN_PLAYERS,
    initialRoomFromUrl: parseRoomQueryParam(),
    roomId: null,
    playerId: null,
    view: null,
    error: null,
    errorSeq: 0,
  }));

  const emitError = useCallback(
    (message: string | null, resetRoom = false, clearInitialUrl = false) => {
      if (message === null) {
        setState((prev) => ({ ...prev, error: null }));
        return;
      }
      errorSeqRef.current += 1;
      const seq = errorSeqRef.current;
      setState((prev) => ({
        ...prev,
        ...(resetRoom
          ? {
              status: "disconnected" as const,
              isConnecting: false,
              roomId: null,
              playerId: null,
              view: null,
            }
          : {}),
        ...(clearInitialUrl ? { initialRoomFromUrl: null } : {}),
        error: message,
        errorSeq: seq,
      }));
    },
    []
  );

  const clearReconnectTimer = useCallback(() => {
    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void fetchServerConfig().then((cfg) => {
      if (!cancelled) {
        setState((prev) => ({ ...prev, ...cfg }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const openWebSocket = useCallback(
    (
      targetRoom: string,
      playerName: string,
      avatarId: string,
      isCreate: boolean,
      preserveSession = false
    ) => {
      clearReconnectTimer();
      intentionalCloseRef.current = true;
      wsRef.current?.close();
      intentionalCloseRef.current = false;

      hasJoinedSessionRef.current = preserveSession;
      activeRoomRef.current = targetRoom.trim().toUpperCase();
      playerNameRef.current = playerName;
      avatarIdRef.current = avatarId;

      const openAttempt = () => {
        if (intentionalCloseRef.current) return;

        const roomNow = activeRoomRef.current;
        const wsUrl = buildRoomWsUrl(roomNow, isCreate);
        const savedToken = roomNow ? getStoredSessionToken(roomNow) : null;

        setState((prev) => ({
          ...prev,
          status: "connecting",
          isConnecting: true,
          roomId: roomNow || prev.roomId,
          error: null,
        }));

        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;
        joinedThisConnRef.current = false;

        ws.onopen = () => {
          if (wsRef.current !== ws || intentionalCloseRef.current) return;
          setState((prev) => ({ ...prev, status: "connected" }));
          ws.send(
            JSON.stringify({
              type: "JoinRoom",
              payload: {
                playerName: playerNameRef.current,
                avatarId: avatarIdRef.current,
                sessionToken: savedToken,
              },
            } satisfies ClientMessage)
          );
        };

        ws.onmessage = (ev) => {
          if (wsRef.current !== ws) return;
          let msg: ServerMessage;
          try {
            msg = JSON.parse(String(ev.data)) as ServerMessage;
          } catch {
            return;
          }

          if (msg.type === "RoomJoined") {
            const p = msg.payload;
            activeRoomRef.current = p.roomId;
            joinedThisConnRef.current = true;
            hasJoinedSessionRef.current = true;
            reconnectAttemptRef.current = 0;
            lastStateRevRef.current = 0;
            saveStoredSessionToken(p.roomId, p.sessionToken);
            setUrlRoom(p.roomId);

            setState((prev) => ({
              ...prev,
              status: "connected",
              isConnecting: false,
              roomId: p.roomId,
              playerId: p.playerId,
              error: null,
            }));

            const pendingCfg = pendingCreateConfigRef.current;
            pendingCreateConfigRef.current = null;
            if (pendingCfg && (pendingCfg.maxPlayers !== 4 || !pendingCfg.stackingEnabled)) {
              ws.send(
                JSON.stringify({
                  type: "ConfigureRoom",
                  payload: {
                    maxPlayers: pendingCfg.maxPlayers,
                    stackingEnabled: pendingCfg.stackingEnabled,
                  },
                } satisfies ClientMessage)
              );
            }
            return;
          }

          if (msg.type === "SyncView") {
            const nextView = msg.payload.view;
            if (nextView.stateRev > 0 && nextView.stateRev < lastStateRevRef.current) {
              return;
            }
            lastStateRevRef.current = nextView.stateRev;
            setState((prev) => ({
              ...prev,
              status: "connected",
              isConnecting: false,
              roomId: nextView.roomId,
              view: nextView,
            }));
            return;
          }

          if (msg.type === "ActionRejected") {
            const { code, message } = msg.payload;
            if (code === "ROOM_NOT_FOUND" && activeRoomRef.current) {
              clearStoredSessionToken(activeRoomRef.current);
              setUrlRoom(null);
            }
            const isPreJoin = !joinedThisConnRef.current;
            const fatal =
              code === "ROOM_NOT_FOUND" ||
              code === "SERVER_FULL" ||
              (isPreJoin && (code === "ROOM_FULL" || code === "GAME_ALREADY_STARTED"));
            if (fatal) {
              intentionalCloseRef.current = true;
              hasJoinedSessionRef.current = false;
              activeRoomRef.current = "";
              emitError(message, true, code === "ROOM_NOT_FOUND");
              ws.close();
              return;
            }
            emitError(message, false);
          }
        };

        ws.onclose = (ev) => {
          if (wsRef.current !== ws) return;
          wsRef.current = null;

          if (intentionalCloseRef.current) {
            setState((prev) => ({ ...prev, status: "disconnected", isConnecting: false }));
            return;
          }

          if (ev.code === 4001) {
            intentionalCloseRef.current = true;
            hasJoinedSessionRef.current = false;
            activeRoomRef.current = "";
            emitError("Kết nối đã bị thay thế bởi phiên khác.", true);
            return;
          }

          if (
            ev.code === 1000 ||
            ev.code === 4002 ||
            ev.code === 4003 ||
            ev.code === 4008 ||
            ev.code === 4404
          ) {
            hasJoinedSessionRef.current = false;
            activeRoomRef.current = "";
            if (ev.code === 4404) {
              setUrlRoom(null);
            }
            errorSeqRef.current += 1;
            const nextSeq = errorSeqRef.current;
            setState((prev) => ({
              ...prev,
              status: "disconnected",
              isConnecting: false,
              roomId: null,
              playerId: null,
              view: null,
              initialRoomFromUrl: ev.code === 4404 ? null : prev.initialRoomFromUrl,
              error:
                prev.error ??
                (ev.code === 1000
                  ? "Phòng chơi đã đóng."
                  : "Không thể kết nối máy chủ phòng chơi."),
              errorSeq: prev.error ? prev.errorSeq : nextSeq,
            }));
            return;
          }

          const canRetry = Boolean(activeRoomRef.current) && hasJoinedSessionRef.current;
          if (!canRetry) {
            setState((prev) => ({
              ...prev,
              status: "disconnected",
              isConnecting: false,
              roomId: null,
              playerId: null,
              view: null,
              error: prev.error ?? "Không thể kết nối máy chủ phòng chơi.",
            }));
            return;
          }

          const attempt = reconnectAttemptRef.current;
          if (attempt >= RECONNECT_BACKOFF_MS.length) {
            emitError("Mất kết nối tới phòng chơi. Vui lòng thử lại.", false);
            setState((prev) => ({ ...prev, status: "disconnected", isConnecting: false }));
            return;
          }

          const delayMs = RECONNECT_BACKOFF_MS[attempt] ?? 4_000;
          reconnectAttemptRef.current = attempt + 1;
          setState((prev) => ({ ...prev, status: "connecting", isConnecting: true }));
          reconnectTimerRef.current = window.setTimeout(openAttempt, delayMs);
        };
      };

      openAttempt();
    },
    [clearReconnectTimer, emitError]
  );

  const createRoom = useCallback(
    (playerName: string, avatarId: string, maxPlayers: number, stackingEnabled = true) => {
      const cleanName = playerName.trim() || "Bạn";
      lastStateRevRef.current = 0;
      reconnectAttemptRef.current = 0;
      pendingCreateConfigRef.current = { maxPlayers, stackingEnabled };
      openWebSocket("", cleanName, avatarId, true);
    },
    [openWebSocket]
  );

  const joinRoom = useCallback(
    async (rawCode: string, playerName: string, avatarId: string) => {
      const cleanCode = rawCode.trim().toUpperCase();
      if (!cleanCode) return emitError("Vui lòng nhập mã phòng để tham gia.");
      if (!isValidRoomCode(cleanCode)) {
        return emitError("Mã phòng chỉ gồm chữ cái hoa, số hoặc dấu gạch nối.");
      }

      const cleanName = playerName.trim() || "Bạn";
      setState((prev) => ({
        ...prev,
        status: "connecting",
        isConnecting: true,
        error: null,
      }));

      const lookup = await fetchRoomSummary(cleanCode);
      if (!lookup.ok) {
        clearStoredSessionToken(cleanCode);
        const clearedUrl = parseRoomQueryParam() === cleanCode;
        if (clearedUrl) setUrlRoom(null);
        return emitError(lookup.error, true, clearedUrl);
      }

      const hasToken = Boolean(getStoredSessionToken(lookup.summary.roomId));
      if (!hasToken && lookup.summary.isGameStarted) {
        return emitError("Ván đấu đã bắt đầu, không thể tham gia.", true);
      }
      if (!hasToken && lookup.summary.playerCount >= lookup.summary.maxPlayers) {
        return emitError("Phòng đã đầy.", true);
      }

      lastStateRevRef.current = 0;
      reconnectAttemptRef.current = 0;
      pendingCreateConfigRef.current = null;
      openWebSocket(lookup.summary.roomId, cleanName, avatarId, false);
    },
    [emitError, openWebSocket]
  );

  const retryReconnect = useCallback(() => {
    const roomNow = activeRoomRef.current;
    if (!roomNow) return;
    reconnectAttemptRef.current = 0;
    openWebSocket(roomNow, playerNameRef.current, avatarIdRef.current, false, true);
  }, [openWebSocket]);

  const send = useCallback((msg: ClientMessage) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    ws.send(JSON.stringify(msg));
  }, []);

  const leaveRoom = useCallback(() => {
    clearReconnectTimer();
    intentionalCloseRef.current = true;
    hasJoinedSessionRef.current = false;
    const roomToLeave = activeRoomRef.current;
    activeRoomRef.current = "";
    pendingCreateConfigRef.current = null;
    lastStateRevRef.current = 0;

    if (roomToLeave) clearStoredSessionToken(roomToLeave);
    setUrlRoom(null);

    const ws = wsRef.current;
    wsRef.current = null;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "LeaveRoom" } satisfies ClientMessage));
      ws.close(1000, "Client left room");
    } else {
      ws?.close();
    }

    setState((prev) => ({
      ...prev,
      status: "disconnected",
      isConnecting: false,
      initialRoomFromUrl: null,
      roomId: null,
      playerId: null,
      view: null,
      error: null,
    }));
  }, [clearReconnectTimer]);

  const clearError = useCallback(() => emitError(null), [emitError]);

  useEffect(() => {
    return () => {
      intentionalCloseRef.current = true;
      clearReconnectTimer();
      wsRef.current?.close();
    };
  }, [clearReconnectTimer]);

  return {
    ...state,
    createRoom,
    joinRoom,
    retryReconnect,
    send,
    leaveRoom,
    clearError,
  };
}
