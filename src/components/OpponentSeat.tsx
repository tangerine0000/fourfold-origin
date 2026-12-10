import { AnimatePresence, motion } from "framer-motion";
import { Avatar, Badge } from "tabletop-ui/react";
import type { PlayerState } from "../engine";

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
  readonly player: PlayerState;
  readonly seatIndex: number;
  readonly slot: OuterSeatSlot;
  readonly isActive: boolean;
  readonly isSkipped: boolean;
  readonly isVulnerable: boolean;
  readonly delta?: number;
  readonly onCatchDoKiep: (targetPlayerId: string) => void;
  readonly registerSeatRef: (playerId: string, el: HTMLDivElement | null) => void;
}

export function OpponentSeat({
  player,
  seatIndex,
  slot,
  isActive,
  isSkipped,
  isVulnerable,
  delta,
  onCatchDoKiep,
  registerSeatRef,
}: OpponentSeatProps) {
  const cardCount = player.hand.length;
  const visibleCount = Math.min(10, cardCount);
  const overflowCount = Math.max(0, cardCount - visibleCount);

  return (
    <div className="tl-seat-anchor" data-slot={slot}>
      <motion.div
        className="tl-seat-stack"
        data-slot={slot}
        data-active={isActive ? "true" : "false"}
        data-skipped={isSkipped ? "true" : "false"}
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
                key={`delta-${delta}`}
                className="tl-delta-badge num"
                initial={{ opacity: 0, y: 8, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                +{delta}
              </motion.span>
            ) : null}
          </AnimatePresence>

          {isSkipped ? (
            <div className="tl-skip-seal" aria-label="Bị Định Thân">
              <span className="tl-skip-seal-badge">Định Thân</span>
            </div>
          ) : null}

          <div className="tl-seat-identity">
            <Avatar
              avatarId={player.avatarId}
              seatIndex={seatIndex}
              size="md"
              out={isSkipped}
              label={player.name}
            />
            <span className="tl-opponent-name">{player.name}</span>
          </div>
        </div>

        <div className="tl-opp-hand" aria-hidden="true">
          {Array.from({ length: visibleCount }).map((_, idx) => (
            <span key={idx} className="tl-opp-card" />
          ))}
          {overflowCount > 0 ? (
            <span className="tl-opp-overflow num">+{overflowCount}</span>
          ) : null}
        </div>

        {isVulnerable ? (
          <button
            type="button"
            className="tl-catch-btn"
            onClick={() => onCatchDoKiep(player.id)}
          >
            Bắt Độ Kiếp!
          </button>
        ) : cardCount === 1 && player.calledDoKiep ? (
          <Badge variant="good">Độ Kiếp!</Badge>
        ) : null}
      </motion.div>
    </div>
  );
}
