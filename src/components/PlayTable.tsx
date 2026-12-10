import { AnimatePresence, motion } from "framer-motion";
import {
  SUIT_LABELS_VI,
  type Card as CardModel,
  type PlayerState,
  type Suit,
  type TurnDirection,
} from "../engine";
import { Card } from "./Card";
import { SuitIcon } from "./CardIcons";
import { OpponentSeat, getOpponentSlots } from "./OpponentSeat";

export interface PlayTableProps {
  readonly opponents: readonly PlayerState[];
  readonly activePlayerId: string;
  readonly skippedPlayerId: string | null;
  readonly vulnerablePlayerId: string | null;
  readonly hitDeltas: Readonly<Record<string, number>>;
  readonly activeSuit: Suit;
  readonly direction: TurnDirection;
  readonly drawPileCount: number;
  readonly topDiscard: CardModel | undefined;
  readonly canHumanDraw: boolean;
  readonly needsHumanDraw: boolean;
  readonly bannerText: string | null;
  readonly dimTable: boolean;
  readonly onDrawCard: () => void;
  readonly onCatchDoKiep: (targetPlayerId: string) => void;
  readonly registerSeatRef: (playerId: string, el: HTMLDivElement | null) => void;
  readonly drawPileRef: (el: HTMLButtonElement | null) => void;
  readonly discardRef: (el: HTMLDivElement | null) => void;
  readonly tableCenterRef: (el: HTMLDivElement | null) => void;
}

export function PlayTable({
  opponents,
  activePlayerId,
  skippedPlayerId,
  vulnerablePlayerId,
  hitDeltas,
  activeSuit,
  direction,
  drawPileCount,
  topDiscard,
  canHumanDraw,
  needsHumanDraw,
  bannerText,
  dimTable,
  onDrawCard,
  onCatchDoKiep,
  registerSeatRef,
  drawPileRef,
  discardRef,
  tableCenterRef,
}: PlayTableProps) {
  const slots = getOpponentSlots(opponents.length);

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

      {opponents.map((bot, idx) => {
        const slot = slots[idx] ?? "top-center";
        return (
          <OpponentSeat
            key={bot.id}
            player={bot}
            seatIndex={idx + 1}
            slot={slot}
            isActive={bot.id === activePlayerId}
            isSkipped={bot.id === skippedPlayerId}
            isVulnerable={bot.id === vulnerablePlayerId}
            delta={hitDeltas[bot.id]}
            onCatchDoKiep={onCatchDoKiep}
            registerSeatRef={registerSeatRef}
          />
        );
      })}

      <div ref={tableCenterRef} className="tl-center-hub" data-suit={activeSuit}>
        <div
          className="tl-suit-emblem"
          data-suit={activeSuit}
          role="img"
          aria-label={`Hệ ${SUIT_LABELS_VI[activeSuit]}`}
        >
          <SuitIcon suit={activeSuit} className="w-6 h-6" />
        </div>

        <div className="tl-piles-arena">
          <motion.div
            className="tl-orbit-arrows"
            data-suit={activeSuit}
            data-direction={direction === 1 ? "cw" : "ccw"}
            animate={{ scaleX: direction === 1 ? 1 : -1 }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 220 220" className="tl-orbit-svg">
              <path
                d="M 48 34 A 86 86 0 0 1 178 40"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="6 6"
              />
              <polygon points="184,45 170,31 168,46" fill="currentColor" />
              <path
                d="M 172 186 A 86 86 0 0 1 42 180"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="6 6"
              />
              <polygon points="36,175 50,189 52,174" fill="currentColor" />
            </svg>
          </motion.div>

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
              aria-label={`Nọc bài (còn ${drawPileCount} lá)`}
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
