import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Avatar, Badge, Button } from "tabletop-ui/react";
import type { Card as CardModel } from "../engine";
import { Card } from "./Card";
import type { DeltaPulse } from "./gameFeedback";
import type { TableSeat } from "./tableAdapter";

export interface PlayerHandProps {
  readonly humanPlayer: TableSeat | undefined;
  readonly cards: readonly CardModel[];
  readonly playableIds: ReadonlySet<string>;
  readonly selectedCardId: string | null;
  readonly highlightCardId?: string | null;
  readonly isHumanTurn: boolean;
  readonly showDoKiepButton: boolean;
  readonly needsDraw: boolean;
  readonly canPassTurn: boolean;
  readonly pendingDrawCount: number;
  readonly catchableOpponent: TableSeat | null;
  readonly humanCalledDoKiep: boolean;
  readonly humanDelta?: DeltaPulse;
  readonly registerSeatRef: (playerId: string, el: HTMLDivElement | null) => void;
  readonly onSelectCard: (cardId: string | null) => void;
  readonly onPlayCard: (cardId: string) => void;
  readonly onDrawCard: () => void;
  readonly onCallDoKiep: () => void;
  readonly onPassTurn: () => void;
  readonly onCatchDoKiep: (targetPlayerId: string) => void;
}

interface SwipeStart {
  readonly pointerId: number;
  readonly cardId: string;
  readonly x: number;
  readonly y: number;
}

type HandDensity = "normal" | "compact" | "crowded";

export function PlayerHand({
  humanPlayer,
  cards,
  playableIds,
  selectedCardId,
  highlightCardId = null,
  isHumanTurn,
  showDoKiepButton,
  needsDraw,
  canPassTurn,
  pendingDrawCount,
  catchableOpponent,
  humanCalledDoKiep,
  humanDelta,
  registerSeatRef,
  onSelectCard,
  onPlayCard,
  onDrawCard,
  onCallDoKiep,
  onPassTurn,
  onCatchDoKiep,
}: PlayerHandProps) {
  const swipeRef = useRef<SwipeStart | null>(null);
  const swipedCardRef = useRef<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const prevCountRef = useRef<number>(cards.length);
  const [scrollHints, setScrollHints] = useState<{
    readonly canLeft: boolean;
    readonly canRight: boolean;
  }>({ canLeft: false, canRight: false });

  const updateScrollHints = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const nextLeft = maxScroll > 4 && el.scrollLeft > 4;
    const nextRight = maxScroll > 4 && el.scrollLeft < maxScroll - 4;
    setScrollHints((prev) =>
      prev.canLeft === nextLeft && prev.canRight === nextRight
        ? prev
        : { canLeft: nextLeft, canRight: nextRight }
    );
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateScrollHints) : null;
    observer?.observe(el);
    updateScrollHints();

    return () => {
      el.removeEventListener("wheel", handleWheel);
      observer?.disconnect();
    };
  }, [updateScrollHints]);

  useEffect(() => {
    const el = scrollRef.current;
    const grew = cards.length > prevCountRef.current;
    prevCountRef.current = cards.length;
    if (!el) return;

    const rafId = window.requestAnimationFrame(() => {
      updateScrollHints();
      if (grew || highlightCardId) {
        if (highlightCardId) {
          const target = el.querySelector<HTMLElement>(`[data-card-id="${highlightCardId}"]`);
          if (target) {
            target.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
            return;
          }
        }
        el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [cards.length, highlightCardId, updateScrollHints]);

  function scrollHandBy(direction: -1 | 1) {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(180, el.clientWidth * 0.55);
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  function handlePointerDown(cardId: string, e: PointerEvent<HTMLButtonElement>) {
    if (!isHumanTurn || !playableIds.has(cardId)) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    swipeRef.current = { pointerId: e.pointerId, cardId, x: e.clientX, y: e.clientY };
    swipedCardRef.current = null;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture errors on synthetic or detached elements.
    }
  }

  function handlePointerMove(cardId: string, e: PointerEvent<HTMLButtonElement>) {
    const start = swipeRef.current;
    if (!start || start.cardId !== cardId || start.pointerId !== e.pointerId) return;
    if (e.pointerType === "mouse" && (e.buttons & 1) === 0) {
      swipeRef.current = null;
      return;
    }

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (dy <= -42 && Math.abs(dy) > Math.abs(dx) * 1.3 && isHumanTurn && playableIds.has(cardId)) {
      swipeRef.current = null;
      swipedCardRef.current = cardId;
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore capture release errors.
      }
      onPlayCard(cardId);
    }
  }

  function handlePointerEnd(e: PointerEvent<HTMLButtonElement>) {
    if (swipeRef.current?.pointerId === e.pointerId) {
      swipeRef.current = null;
    }
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore capture release errors.
    }
  }

  function handleLostPointerCapture() {
    swipeRef.current = null;
  }

  function handleCardClick(cardId: string) {
    swipeRef.current = null;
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

  const hasPendingPenalty = isHumanTurn && pendingDrawCount > 0;
  const showFloatingCta =
    showDoKiepButton || needsDraw || canPassTurn || hasPendingPenalty || catchableOpponent !== null;
  const density: HandDensity =
    cards.length >= 11 ? "crowded" : cards.length >= 6 ? "compact" : "normal";
  const hasOverflow = scrollHints.canLeft || scrollHints.canRight;

  return (
    <section
      className="tl-tier-bot"
      data-active={isHumanTurn ? "true" : "false"}
      aria-label="Bài trên tay của bạn"
    >
      <div className="tl-hand-wrap">
        <AnimatePresence>
          {showFloatingCta ? (
            <motion.div
              key="hand-cta-dock"
              className="tl-dokiep-dock"
              initial={{ opacity: 0, y: 12, scale: 0.88 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.9 }}
              transition={{ duration: 0.22 }}
            >
              {showDoKiepButton ? (
                <Button
                  variant="primary"
                  size="sm"
                  className="tl-dokiep-btn tl-dokiep-btn--ready"
                  onClick={onCallDoKiep}
                >
                  Độ Kiếp!
                </Button>
              ) : null}
              {catchableOpponent ? (
                <Button
                  variant="danger"
                  size="sm"
                  className="tl-dokiep-btn tl-dokiep-btn--ready"
                  aria-label={`Bắt Độ Kiếp ${catchableOpponent.name}`}
                  onClick={() => onCatchDoKiep(catchableOpponent.id)}
                >
                  Bắt Độ Kiếp · {catchableOpponent.name}
                </Button>
              ) : null}
              {hasPendingPenalty ? (
                <Button
                  variant="danger"
                  size="sm"
                  className={needsDraw ? "tl-dokiep-btn tl-dokiep-btn--ready" : "tl-dokiep-btn"}
                  onClick={onDrawCard}
                >
                  Nhận phạt +{pendingDrawCount} lá
                </Button>
              ) : needsDraw ? (
                <Button
                  variant="gold"
                  size="sm"
                  className="tl-dokiep-btn tl-dokiep-btn--ready"
                  onClick={onDrawCard}
                >
                  Rút lá bài
                </Button>
              ) : null}
              {canPassTurn ? (
                <Button
                  variant="gold"
                  size="sm"
                  className="tl-dokiep-btn"
                  onClick={onPassTurn}
                >
                  Bỏ lượt
                </Button>
              ) : null}
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="tl-hand-header">
          <motion.div
            ref={(el) => registerSeatRef(humanPlayer?.id ?? "human", el)}
            className="tl-human-seat-chip"
            data-active={isHumanTurn ? "true" : "false"}
            animate={humanDelta ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
            transition={{ duration: 0.36 }}
          >
            {isHumanTurn ? <span className="tl-turn-vfx" aria-hidden="true" /> : null}

            <AnimatePresence>
              {humanDelta ? (
                <motion.span
                  key={`human-delta-${humanDelta.seq}`}
                  className="tl-delta-badge num"
                  initial={{ opacity: 0, y: 8, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  +{humanDelta.amount}
                </motion.span>
              ) : null}
            </AnimatePresence>

            <Avatar
              avatarId={humanPlayer?.avatarId ?? "dragon"}
              seatIndex={humanPlayer?.seatIndex ?? 0}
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
          ) : hasPendingPenalty ? (
            <span className="tl-hand-hint truncate">
              {playableIds.size > 0
                ? `Đè +2/+4 hoặc nhận +${pendingDrawCount}`
                : `Chạm nhận phạt +${pendingDrawCount} lá`}
            </span>
          ) : humanCalledDoKiep && cards.length <= 2 ? (
            <Badge variant="good">Đã Độ Kiếp!</Badge>
          ) : null}
        </div>

        <div className="tl-hand-tray">
          {hasOverflow ? (
            <button
              type="button"
              className="tl-hand-nav-btn tl-hand-nav-btn--left"
              aria-label="Cuộn bài sang trái"
              disabled={!scrollHints.canLeft}
              onClick={() => scrollHandBy(-1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M15 6 L9 12 L15 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ) : null}

          <div
            ref={scrollRef}
            className="tl-hand-scroll"
            data-density={density}
            data-overflow={hasOverflow ? "true" : "false"}
            onScroll={updateScrollHints}
          >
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
                  onLostPointerCapture={handleLostPointerCapture}
                />
              );
            })}
          </div>

          {hasOverflow ? (
            <button
              type="button"
              className="tl-hand-nav-btn tl-hand-nav-btn--right"
              aria-label="Cuộn bài sang phải"
              disabled={!scrollHints.canRight}
              onClick={() => scrollHandBy(1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M9 6 L15 12 L9 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
