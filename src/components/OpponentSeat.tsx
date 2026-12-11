import { AnimatePresence, motion } from "framer-motion";
import { Avatar, Badge } from "tabletop-ui/react";
import type { DeltaPulse } from "./gameFeedback";
import type { TableSeat } from "./tableAdapter";

export type OuterSeatSlot =
  | "top-left"
  | "top-center"
  | "top-right"
  | "mid-left"
  | "mid-right";

export function getOpponentSlots(opponentCount: number): readonly OuterSeatSlot[] {
  switch (opponentCount) {
    case 1:
      return ["top-center"];
    case 2:
      return ["top-left", "top-right"];
    case 3:
      return ["mid-left", "top-center", "mid-right"];
    case 4:
      return ["mid-left", "top-left", "top-right", "mid-right"];
    default:
      return ["mid-left", "top-left", "top-center", "top-right", "mid-right"];
  }
}

export interface OpponentSeatProps {
  readonly player: TableSeat;
  readonly slot: OuterSeatSlot;
  readonly isActive: boolean;
  readonly isSkipped: boolean;
  readonly delta?: DeltaPulse;
  readonly registerSeatRef: (playerId: string, el: HTMLDivElement | null) => void;
}

export function OpponentSeat({
  player,
  slot,
  isActive,
  isSkipped,
  delta,
  registerSeatRef,
}: OpponentSeatProps) {
  const cardCount = player.handCount;
  const visibleCount = Math.min(8, cardCount);
  const hasMoreCards = cardCount > visibleCount;
  const isOffline = !player.isBot && !player.isConnected;

  return (
    <div className="tl-seat-anchor" data-slot={slot}>
      <motion.div
        className="tl-seat-stack"
        data-slot={slot}
        data-active={isActive ? "true" : "false"}
        data-skipped={isSkipped ? "true" : "false"}
        data-offline={isOffline ? "true" : "false"}
        data-card-count={cardCount}
        animate={delta ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
        transition={{ duration: 0.36 }}
        aria-label={`${player.name} (${cardCount} lá)`}
      >
        <div
          ref={(el) => registerSeatRef(player.id, el)}
          className="tl-seat-card"
          data-slot={slot}
          data-active={isActive ? "true" : "false"}
          data-skipped={isSkipped ? "true" : "false"}
        >
          {isActive ? <span className="tl-turn-vfx" aria-hidden="true" /> : null}

          <AnimatePresence>
            {delta ? (
              <motion.span
                key={`delta-${delta.seq}`}
                className="tl-delta-badge num"
                initial={{ opacity: 0, y: 8, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                +{delta.amount}
              </motion.span>
            ) : null}
          </AnimatePresence>

          <div className="tl-seat-identity">
            <div className="tl-avatar-wrap">
              <Avatar
                avatarId={player.avatarId}
                seatIndex={player.seatIndex}
                size="md"
                out={isSkipped || isOffline}
                label={player.name}
              />
              {isSkipped ? (
                <div className="tl-skip-seal" aria-label="Bị Định Thân">
                  <span className="tl-skip-seal-badge">Định Thân</span>
                </div>
              ) : null}
            </div>
            <div className="tl-seat-name-row">
              <span className="tl-opponent-name">{player.name}</span>
              <Badge
                variant={cardCount <= 1 ? "danger" : "on-dark"}
                className="num tl-opp-count-badge"
              >
                {cardCount}
              </Badge>
            </div>
          </div>
        </div>

        <div className="tl-opp-hand" aria-hidden="true">
          {Array.from({ length: visibleCount }).map((_, idx) => (
            <span key={idx} className="tl-opp-card" />
          ))}
          {hasMoreCards ? <span className="tl-opp-more">…</span> : null}
        </div>

        {isOffline ? (
          <Badge variant="neutral">Mất kết nối</Badge>
        ) : cardCount === 1 && player.calledDoKiep ? (
          <Badge variant="good">Độ Kiếp!</Badge>
        ) : null}
      </motion.div>
    </div>
  );
}
