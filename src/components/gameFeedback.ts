import { playSound } from "tabletop-ui/audio";
import type { ToastVariant } from "tabletop-ui/react";
import { SUIT_LABELS_VI, type GameEvent, type GamePhase } from "../engine";
import { triggerHaptic } from "../utils/haptics";
import type { VFXManager, VFXPoint } from "../vfx";

export interface DeltaPulse {
  readonly amount: number;
  readonly seq: number;
}

export interface FeedbackSnapshot {
  readonly players: readonly { readonly id: string; readonly name: string }[];
  readonly phase: GamePhase;
  readonly pendingDrawnCardId: string | null;
  readonly lastEvents: readonly GameEvent[];
}

export interface FeedbackContext {
  readonly localPlayerId: string;
  readonly vfx: VFXManager | null;
  readonly tableOrigin: VFXPoint;
  readonly discardOrigin: VFXPoint;
  readonly getPlayerAnchor: (playerId: string | undefined) => VFXPoint;
  readonly showToast: (text: string, variant?: ToastVariant) => void;
  readonly showBanner: (text: string, durationMs?: number, withDim?: boolean) => void;
  readonly pulseDelta: (playerId: string, amount: number, durationMs?: number, delayMs?: number) => void;
}

export function dispatchGameEvents(nextState: FeedbackSnapshot, ctx: FeedbackContext): void {
  const {
    localPlayerId,
    vfx,
    tableOrigin,
    discardOrigin,
    getPlayerAnchor,
    showToast,
    showBanner,
    pulseDelta,
  } = ctx;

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
        showBanner("ĐẢO CỰC", 960);
        vfx?.trigger({ kind: "reverse", suit: evt.card.suit, origin: tableOrigin });
      } else if (evt.card.rank === "draw2") {
        const stackEvt = nextState.lastEvents.find((item) => item.type === "draw_stacked");
        if (stackEvt && stackEvt.type === "draw_stacked") {
          playSound("alert");
          showBanner(
            stackEvt.total > 2 ? `CỘNG DỒN +${stackEvt.total}!` : "SONG CHƯỞNG +2",
            1600
          );
          vfx?.trigger({
            kind: "draw2",
            suit: evt.card.suit,
            origin: discardOrigin,
            target: getPlayerAnchor(stackEvt.targetPlayerId),
          });
          if (stackEvt.targetPlayerId === localPlayerId) {
            triggerHaptic("draw2");
            showToast(`Chuỗi phạt +${stackEvt.total} lá — đè bài hoặc rút!`, "danger");
          }
        } else {
          const draw2Evt = nextState.lastEvents.find(
            (item) => item.type === "cards_drawn" && item.reason === "draw2"
          );
          const drawnCount = draw2Evt && draw2Evt.type === "cards_drawn" ? draw2Evt.count : 0;
          playSound("alert");
          showBanner("SONG CHƯỞNG +2", 1600);
          vfx?.trigger({
            kind: "draw2",
            suit: evt.card.suit,
            origin: discardOrigin,
            target: getPlayerAnchor(evt.targetPlayerId),
          });
          if (evt.targetPlayerId && drawnCount > 0) {
            pulseDelta(evt.targetPlayerId, drawnCount, 1700, 760);
          }
          if (evt.targetPlayerId === localPlayerId && drawnCount > 0) {
            triggerHaptic("draw2");
            showToast(`Bạn bị Song Chưởng (+${drawnCount} lá)!`, "danger");
          }
        }
      } else if (evt.card.rank === "wild4" && nextState.phase === "awaiting_suit") {
        playSound("action");
      } else {
        playSound("step");
      }
    } else if (evt.type === "suit_changed") {
      if (evt.via === "wild") {
        playSound("celebration");
        vfx?.trigger({ kind: "wild", suit: evt.suit, origin: tableOrigin });
        showToast(`Hoán Khí: chuyển sang hệ ${SUIT_LABELS_VI[evt.suit]}`);
      } else {
        const stackEvt = nextState.lastEvents.find((item) => item.type === "draw_stacked");
        if (stackEvt && stackEvt.type === "draw_stacked") {
          playSound("urgent");
          showBanner(
            stackEvt.total > 4 ? `LINH BẠO +${stackEvt.total}!` : "LINH BẠO +4",
            2200,
            true
          );
          vfx?.trigger({
            kind: "wild4",
            suit: evt.suit,
            origin: tableOrigin,
            target: getPlayerAnchor(stackEvt.targetPlayerId),
          });
          if (stackEvt.targetPlayerId === localPlayerId) {
            triggerHaptic("wild4");
            showToast(
              `Linh Bạo (+${stackEvt.total}) · Hệ ${SUIT_LABELS_VI[evt.suit]} — đè +4/+2 cùng hệ hoặc rút!`,
              "danger"
            );
          }
        } else {
          const draw4Evt = nextState.lastEvents.find(
            (item) => item.type === "cards_drawn" && item.reason === "wild4"
          );
          const targetId = draw4Evt && draw4Evt.type === "cards_drawn" ? draw4Evt.playerId : undefined;
          const drawnCount = draw4Evt && draw4Evt.type === "cards_drawn" ? draw4Evt.count : 0;
          playSound("urgent");
          showBanner("LINH BẠO +4", 2200, true);
          vfx?.trigger({
            kind: "wild4",
            suit: evt.suit,
            origin: tableOrigin,
            target: getPlayerAnchor(targetId),
          });
          if (targetId && drawnCount > 0) {
            pulseDelta(targetId, drawnCount, 2000, 1320);
          }
          if (targetId === localPlayerId && drawnCount > 0) {
            triggerHaptic("wild4");
            showToast(`Linh Bạo! Bạn rút ${drawnCount} lá · Hệ ${SUIT_LABELS_VI[evt.suit]}`, "danger");
          }
        }
      }
    } else if (evt.type === "cards_drawn" && evt.reason === "stack_penalty") {
      const target = nextState.players.find((p) => p.id === evt.playerId);
      playSound("alert");
      if (evt.count > 0) {
        pulseDelta(evt.playerId, evt.count, 1800, 0);
      }
      if (evt.playerId === localPlayerId) {
        triggerHaptic(evt.count >= 4 ? "wild4" : "draw2");
        showToast(`Bạn nhận phạt +${evt.count} lá · Qua lượt`, "danger");
      } else {
        showToast(`${target?.name ?? "Đối thủ"} nhận phạt +${evt.count} lá!`, "neutral");
      }
    } else if (evt.type === "cards_drawn" && evt.reason === "draw") {
      playSound("roll");
      if (evt.count > 0) {
        pulseDelta(evt.playerId, evt.count);
      }
      if (evt.playerId === localPlayerId && evt.count > 0) {
        if (nextState.pendingDrawnCardId !== null) {
          showToast("Rút được lá hợp lệ — đánh ngay hoặc Bỏ lượt!", "good");
        } else {
          showToast(`Bạn đã rút ${evt.count} lá · Qua lượt`, "neutral");
        }
      }
    } else if (evt.type === "turn_passed") {
      playSound("step");
    } else if (evt.type === "do_kiep_called") {
      const caller = nextState.players.find((p) => p.id === evt.playerId);
      playSound("celebration");
      showBanner("ĐỘ KIẾP!", 1040);
      showToast(`${caller?.name ?? "Người chơi"} hô Độ Kiếp!`, "good");
    } else if (evt.type === "do_kiep_penalty") {
      const target = nextState.players.find((p) => p.id === evt.playerId);
      playSound("alert");
      triggerHaptic("draw2");
      if (evt.penalty > 0) {
        pulseDelta(evt.playerId, evt.penalty);
      }
      showToast(`Độ Kiếp Thất Bại — ${target?.name ?? "Người chơi"} +${evt.penalty} lá!`, "danger");
    } else if (evt.type === "game_won") {
      playSound("win");
      triggerHaptic("wild4");
    }
  }
}
