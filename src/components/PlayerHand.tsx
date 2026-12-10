import { useRef, type PointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Avatar, Badge, Button } from "tabletop-ui/react";
import type { Card as CardModel, PlayerState } from "../engine";
import { Card } from "./Card";

export interface PlayerHandProps {
  readonly humanPlayer: PlayerState | undefined;
  readonly cards: readonly CardModel[];
  readonly playableIds: ReadonlySet<string>;
  readonly selectedCardId: string | null;
  readonly isHumanTurn: boolean;
  readonly showDoKiepButton: boolean;
  readonly humanCalledDoKiep: boolean;
  readonly humanDelta?: number;
  readonly registerSeatRef: (playerId: string, el: HTMLDivElement | null) => void;
  readonly onSelectCard: (cardId: string | null) => void;
  readonly onPlayCard: (cardId: string) => void;
  readonly onCallDoKiep: () => void;
}

interface SwipeStart {
  readonly cardId: string;
  readonly x: number;
  readonly y: number;
}

export function PlayerHand({
  humanPlayer,
  cards,
  playableIds,
  selectedCardId,
  isHumanTurn,
  showDoKiepButton,
  humanCalledDoKiep,
  humanDelta,
  registerSeatRef,
  onSelectCard,
  onPlayCard,
  onCallDoKiep,
}: PlayerHandProps) {
  const swipeRef = useRef<SwipeStart | null>(null);
  const swipedCardRef = useRef<string | null>(null);

  function handlePointerDown(cardId: string, e: PointerEvent<HTMLButtonElement>) {
    swipeRef.current = { cardId, x: e.clientX, y: e.clientY };
    swipedCardRef.current = null;
  }

  function handlePointerMove(cardId: string, e: PointerEvent<HTMLButtonElement>) {
    const start = swipeRef.current;
    if (!start || start.cardId !== cardId) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (dy <= -42 && Math.abs(dy) > Math.abs(dx) * 1.3 && playableIds.has(cardId)) {
      swipeRef.current = null;
      swipedCardRef.current = cardId;
      onPlayCard(cardId);
    }
  }

  function handlePointerEnd() {
    swipeRef.current = null;
  }

  function handleCardClick(cardId: string) {
    if (swipedCardRef.current === cardId) {
      swipedCardRef.current = null;
      return;
    }

    if (!isHumanTurn || !playableIds.has(cardId)) {
      if (selectedCardId !== null) onSelectCard(null);
      return;
    }

    if (selectedCardId === cardId) {
      onPlayCard(cardId);
    } else {
      onSelectCard(cardId);
    }
  }

  return (
    <section
      className="tl-tier-bot"
      data-active={isHumanTurn ? "true" : "false"}
      aria-label="Bài trên tay của bạn"
    >
      <div className="tl-hand-wrap">
        <AnimatePresence>
          {showDoKiepButton ? (
            <motion.div
              key="dokiep-cta"
              className="tl-dokiep-dock"
              initial={{ opacity: 0, y: 12, scale: 0.88 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.9 }}
              transition={{ duration: 0.22 }}
            >
              <Button
                variant="primary"
                size="sm"
                className="tl-dokiep-btn tl-dokiep-btn--ready"
                onClick={onCallDoKiep}
              >
                Độ Kiếp!
              </Button>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="tl-hand-header">
          <motion.div
            ref={(el) => registerSeatRef("human", el)}
            className="tl-human-seat-chip"
            data-active={isHumanTurn ? "true" : "false"}
            animate={humanDelta ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
            transition={{ duration: 0.36 }}
          >
            {isHumanTurn ? <span className="tl-turn-vfx" aria-hidden="true" /> : null}

            <AnimatePresence>
              {humanDelta ? (
                <motion.span
                  key={`human-delta-${humanDelta}`}
                  className="tl-delta-badge num"
                  initial={{ opacity: 0, y: 8, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  +{humanDelta}
                </motion.span>
              ) : null}
            </AnimatePresence>

            <Avatar
              avatarId={humanPlayer?.avatarId ?? "dragon"}
              seatIndex={0}
              size="md"
              label={humanPlayer?.name ?? "Bạn"}
            />
            <span className="tl-opponent-name">{humanPlayer?.name ?? "Bạn"}</span>
            <Badge variant={cards.length <= 1 ? "danger" : "on-dark"} className="num">
              {cards.length}
            </Badge>
          </motion.div>

          {selectedCardId ? (
            <span className="tl-hand-hint truncate">Chạm lại / vuốt lên</span>
          ) : humanCalledDoKiep && cards.length === 1 ? (
            <Badge variant="good">Đã Độ Kiếp!</Badge>
          ) : null}
        </div>

        <div className="tl-hand-scroll">
          {cards.map((card) => {
            const isPlayable = isHumanTurn && playableIds.has(card.id);
            const isSelected = selectedCardId === card.id;
            return (
              <Card
                key={card.id}
                card={card}
                size="hand"
                selected={isSelected}
                playable={!isHumanTurn || isPlayable}
                onClick={() => handleCardClick(card.id)}
                onPointerDown={(e) => handlePointerDown(card.id, e)}
                onPointerMove={(e) => handlePointerMove(card.id, e)}
                onPointerUp={handlePointerEnd}
                onPointerCancel={handlePointerEnd}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
