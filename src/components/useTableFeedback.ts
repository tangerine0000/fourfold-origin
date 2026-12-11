import { useCallback, useEffect, useRef, useState } from "react";
import type { ToastVariant } from "tabletop-ui/react";
import type { Suit } from "../engine";
import { createDefaultVFXManager, type VFXManager, type VFXPoint } from "../vfx";
import { dispatchGameEvents, type DeltaPulse, type FeedbackSnapshot } from "./gameFeedback";

export interface ToastMessage {
  readonly id: number;
  readonly text: string;
  readonly variant: ToastVariant;
}

export function useTableFeedback() {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [bannerText, setBannerText] = useState<string | null>(null);
  const [dimTable, setDimTable] = useState(false);
  const [hitDeltas, setHitDeltas] = useState<Readonly<Record<string, DeltaPulse>>>({});

  const vfxRef = useRef<VFXManager | null>(null);
  vfxRef.current ??= createDefaultVFXManager();

  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const seatElsRef = useRef<Map<string, HTMLElement>>(new Map());
  const drawPileElRef = useRef<HTMLButtonElement | null>(null);
  const discardElRef = useRef<HTMLDivElement | null>(null);
  const tableCenterElRef = useRef<HTMLDivElement | null>(null);
  const localPlayerIdRef = useRef<string>("human");
  const timersRef = useRef<Set<number>>(new Set());
  const bannerTimerRef = useRef<number | null>(null);
  const bannerSeqRef = useRef(0);
  const deltaTimersRef = useRef<Map<string, number>>(new Map());
  const deltaSeqRef = useRef(0);
  const toastSeqRef = useRef(0);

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

    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = null;
    }
    bannerSeqRef.current += 1;

    for (const id of deltaTimersRef.current.values()) {
      window.clearTimeout(id);
    }
    deltaTimersRef.current.clear();
  }, []);

  useEffect(() => {
    const manager = vfxRef.current;
    if (canvasElRef.current) {
      manager?.attachCanvas(canvasElRef.current);
    }

    const handleResize = () => manager?.syncCanvasSize();
    window.addEventListener("resize", handleResize);

    const observer =
      typeof ResizeObserver !== "undefined" && canvasElRef.current
        ? new ResizeObserver(() => manager?.syncCanvasSize())
        : null;
    if (observer && canvasElRef.current) {
      observer.observe(canvasElRef.current);
    }

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", handleResize);
      clearUiTimers();
      manager?.clear();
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
      const fallback: VFXPoint =
        playerId === localPlayerIdRef.current ? [0.22, 0.78] : [0.5, 0.2];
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

  const showBanner = useCallback((text: string, durationMs = 1040, withDim = false) => {
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = null;
    }
    bannerSeqRef.current += 1;
    const seq = bannerSeqRef.current;

    setBannerText(text);
    setDimTable(withDim);
    bannerTimerRef.current = window.setTimeout(() => {
      bannerTimerRef.current = null;
      if (bannerSeqRef.current !== seq) return;
      setBannerText(null);
      setDimTable(false);
    }, durationMs);
  }, []);

  const pulseDelta = useCallback(
    (playerId: string, amount: number, durationMs = 1100, delayMs = 0) => {
      const triggerPulse = () => {
        const existingTimer = deltaTimersRef.current.get(playerId);
        if (existingTimer !== undefined) {
          window.clearTimeout(existingTimer);
        }

        deltaSeqRef.current += 1;
        const seq = deltaSeqRef.current;
        setHitDeltas((prev) => ({ ...prev, [playerId]: { amount, seq } }));

        const timerId = window.setTimeout(() => {
          deltaTimersRef.current.delete(playerId);
          setHitDeltas((prev) => {
            if (prev[playerId]?.seq !== seq) return prev;
            const copy = { ...prev };
            delete copy[playerId];
            return copy;
          });
        }, durationMs);
        deltaTimersRef.current.set(playerId, timerId);
      };

      if (delayMs > 0) {
        scheduleUiTimer(delayMs, triggerPulse);
      } else {
        triggerPulse();
      }
    },
    [scheduleUiTimer]
  );

  const dispatchEvents = useCallback(
    (snapshot: FeedbackSnapshot, localPlayerId = "human") => {
      localPlayerIdRef.current = localPlayerId;
      dispatchGameEvents(snapshot, {
        localPlayerId,
        vfx: vfxRef.current,
        tableOrigin: getElementAnchor(tableCenterElRef.current, [0.5, 0.43]),
        discardOrigin: getElementAnchor(discardElRef.current, [0.6, 0.44]),
        getPlayerAnchor,
        showToast,
        showBanner,
        pulseDelta,
      });
    },
    [getElementAnchor, getPlayerAnchor, pulseDelta, showBanner, showToast]
  );

  const triggerDrawPrompt = useCallback(
    (suit: Suit) => {
      vfxRef.current?.trigger({
        kind: "draw_prompt",
        suit,
        origin: getElementAnchor(drawPileElRef.current, [0.42, 0.48]),
      });
    },
    [getElementAnchor]
  );

  const resetFeedback = useCallback(() => {
    clearUiTimers();
    vfxRef.current?.clear();
    setToast(null);
    setBannerText(null);
    setDimTable(false);
    setHitDeltas({});
  }, [clearUiTimers]);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  return {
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
    showToast,
    triggerDrawPrompt,
    resetFeedback,
    dismissToast,
  };
}
