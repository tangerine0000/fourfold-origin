import { AnimatePresence, motion } from "framer-motion";
import {
  SUIT_LABELS_VI,
  type Card as CardModel,
  type Suit,
  type TurnDirection,
} from "../engine";
import { Card } from "./Card";
import { SuitIcon } from "./CardIcons";
import type { DeltaPulse } from "./gameFeedback";
import { OpponentSeat, getOpponentSlots } from "./OpponentSeat";
import { OrbitBeastRing } from "./OrbitBeastRing";
import type { TableSeat } from "./tableAdapter";

export interface PlayTableProps {
  readonly opponents: readonly TableSeat[];
  readonly activePlayerId: string;
  readonly skippedPlayerId: string | null;
  readonly hitDeltas: Readonly<Record<string, DeltaPulse>>;
  readonly activeSuit: Suit;
  readonly direction: TurnDirection;
  readonly drawPileCount: number;
  readonly pendingDrawCount: number;
  readonly topDiscard: CardModel | undefined;
  readonly canHumanDraw: boolean;
  readonly needsHumanDraw: boolean;
  readonly bannerText: string | null;
  readonly dimTable: boolean;
  readonly onDrawCard: () => void;
  readonly registerSeatRef: (playerId: string, el: HTMLDivElement | null) => void;
  readonly drawPileRef: (el: HTMLButtonElement | null) => void;
  readonly discardRef: (el: HTMLDivElement | null) => void;
  readonly tableCenterRef: (el: HTMLDivElement | null) => void;
}

export function PlayTable({
  opponents,
  activePlayerId,
  skippedPlayerId,
  hitDeltas,
  activeSuit,
  direction,
  drawPileCount,
  pendingDrawCount,
  topDiscard,
  canHumanDraw,
  needsHumanDraw,
  bannerText,
  dimTable,
  onDrawCard,
  registerSeatRef,
  drawPileRef,
  discardRef,
  tableCenterRef,
}: PlayTableProps) {
  const slots = getOpponentSlots(opponents.length);
  const isStackPenaltyTurn = pendingDrawCount > 0 && canHumanDraw;

  return (
    <section className="tl-playfield" aria-label="Bàn đấu Tứ Linh">
      <div className="tl-ambient-glow" data-suit={activeSuit} aria-hidden="true" />
      {dimTable ? <div className="tl-table-dim" aria-hidden="true" /> : null}

      <AnimatePresence>
        {bannerText ? (
          <motion.div
            key={bannerText}
            className="tl-drama-banner font-title-poster"
            initial={{ opacity: 0, scale: 0.82, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.06, y: -12 }}
            transition={{ duration: 0.22 }}
          >
            {bannerText}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {opponents.map((seat, idx) => {
        const slot = slots[idx] ?? "top-center";
        return (
          <OpponentSeat
            key={seat.id}
            player={seat}
            slot={slot}
            isActive={seat.id === activePlayerId}
            isSkipped={seat.id === skippedPlayerId}
            delta={hitDeltas[seat.id]}
            registerSeatRef={registerSeatRef}
          />
        );
      })}

      <div ref={tableCenterRef} className="tl-center-hub" data-suit={activeSuit}>
        <div className="tl-hub-top">
          <div
            className="tl-suit-emblem"
            data-suit={activeSuit}
            role="img"
            aria-label={`Hệ ${SUIT_LABELS_VI[activeSuit]}`}
          >
            <SuitIcon suit={activeSuit} className="w-6 h-6" />
          </div>

          <AnimatePresence>
            {pendingDrawCount > 0 ? (
              <motion.div
                key={`stack-${pendingDrawCount}`}
                role="status"
                aria-live="polite"
                className="tl-stack-badge num"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
              >
                Cộng dồn +{pendingDrawCount}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="tl-piles-arena">
          <OrbitBeastRing activeSuit={activeSuit} direction={direction} />

          <div className="tl-pile-slot">
            <AnimatePresence>
              {needsHumanDraw ? (
                <motion.div
                  key="draw-pointer"
                  className="tl-draw-pointer"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5">
                    <path
                      d="M12 4 V18 M6 13 L12 19 L18 13"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <button
              ref={drawPileRef}
              type="button"
              className="tl-draw-stack"
              data-needs-draw={needsHumanDraw ? "true" : "false"}
              data-stack-penalty={isStackPenaltyTurn ? "true" : "false"}
              aria-label={
                isStackPenaltyTurn
                  ? `Nhận phạt +${pendingDrawCount} lá (nọc còn ${drawPileCount} lá)`
                  : `Nọc bài (còn ${drawPileCount} lá)`
              }
              disabled={!canHumanDraw}
              onClick={onDrawCard}
            >
              {needsHumanDraw ? (
                <>
                  <span className="tl-draw-vfx-ring" aria-hidden="true" />
                  <span className="tl-draw-vfx-ring tl-draw-vfx-ring--delay" aria-hidden="true" />
                </>
              ) : null}
              <Card faceDown size="md" />
              <span className="tl-draw-count-chip num" aria-hidden="true">
                {drawPileCount}
              </span>
            </button>
          </div>

          <motion.div
            className="tl-direction-ring"
            data-suit={activeSuit}
            animate={{ scaleX: direction === 1 ? 1 : -1, rotate: direction === 1 ? 0 : 180 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            aria-label={direction === 1 ? "Chiều kim đồng hồ" : "Ngược chiều kim đồng hồ"}
          >
            <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
              <path
                d="M8 13 A11 11 0 0 1 28 13"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <polygon points="30,15 24,8 22,16" fill="currentColor" />
              <path
                d="M28 23 A11 11 0 0 1 8 23"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <polygon points="6,21 12,28 14,20" fill="currentColor" />
            </svg>
          </motion.div>

          <div ref={discardRef} className="tl-pile-slot">
            <AnimatePresence mode="popLayout">
              {topDiscard ? (
                <motion.div
                  key={topDiscard.id}
                  initial={{ opacity: 0.4, scale: 0.88, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                >
                  <Card card={topDiscard} size="md" />
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
