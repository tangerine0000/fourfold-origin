import type { PointerEventHandler } from "react";
import { ACTION_LABELS_VI, SUIT_LABELS_VI, type Card as CardModel } from "../engine";
import {
  ActionWeaponIcon,
  BeastSilhouette,
  CardBackPattern,
  SuitIcon,
  WildTileGraphic,
} from "./CardIcons";

export interface PlayingCardProps {
  readonly card?: CardModel;
  readonly faceDown?: boolean;
  readonly size?: "sm" | "md" | "hand";
  readonly selected?: boolean;
  readonly playable?: boolean;
  readonly disabled?: boolean;
  readonly className?: string;
  readonly onClick?: () => void;
  readonly onPointerDown?: PointerEventHandler<HTMLButtonElement>;
  readonly onPointerMove?: PointerEventHandler<HTMLButtonElement>;
  readonly onPointerUp?: PointerEventHandler<HTMLButtonElement>;
  readonly onPointerCancel?: PointerEventHandler<HTMLButtonElement>;
  readonly onLostPointerCapture?: PointerEventHandler<HTMLButtonElement>;
}

function getCornerLabel(card: CardModel): string {
  switch (card.rank) {
    case "skip":
      return "⊘";
    case "reverse":
      return "⇄";
    case "draw2":
      return "+2";
    case "wild":
      return "✦";
    case "wild4":
      return "+4";
    default:
      return String(card.rank);
  }
}

function getCardAriaLabel(card: CardModel): string {
  if (card.rank === "wild") return ACTION_LABELS_VI.wild;
  if (card.rank === "wild4") return `${ACTION_LABELS_VI.wild4} (+4)`;
  const suitLabel = card.suit ? SUIT_LABELS_VI[card.suit] : "";
  if (card.rank === "skip" || card.rank === "reverse" || card.rank === "draw2") {
    return `${ACTION_LABELS_VI[card.rank]} ${suitLabel}`;
  }
  return `${suitLabel} ${card.rank}`;
}

export function Card({
  card,
  faceDown = false,
  size = "hand",
  selected = false,
  playable = true,
  disabled = false,
  className = "",
  onClick,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onLostPointerCapture,
}: PlayingCardProps) {
  const sizeClass =
    size === "sm" ? "tl-card--sm" : size === "md" ? "tl-card--md" : "tl-card--hand";

  if (faceDown || !card) {
    return (
      <div className={`tl-card tl-card--back ${sizeClass} ${className}`.trim()} aria-label="Bài úp">
        <CardBackPattern />
      </div>
    );
  }

  const suitAttr = card.suit ?? "wild";
  const corner = getCornerLabel(card);
  const isAction = card.rank === "skip" || card.rank === "reverse" || card.rank === "draw2";
  const isWild = card.rank === "wild" || card.rank === "wild4";
  const ribbonText = isAction || isWild ? ACTION_LABELS_VI[card.rank] : null;
  const clickableClass = onClick && !disabled ? "tl-card--clickable" : "";

  const content = (
    <>
      <span className="tl-card-watermark" aria-hidden="true" />
      <span className="tl-card-inner-frame" aria-hidden="true" />

      <span className="tl-card-corner num" aria-hidden="true">
        <span>{corner}</span>
        <SuitIcon suit={suitAttr} />
      </span>

      <span className="tl-card-center">
        <span className="tl-octagon-frame">
          <svg viewBox="0 0 100 100" className="tl-octagon-bg" aria-hidden="true">
            <polygon
              points="29,3 71,3 97,29 97,71 71,97 29,97 3,71 3,29"
              className="tl-octagon-poly"
            />
          </svg>
          {typeof card.rank === "number" && card.suit ? (
            <>
              <BeastSilhouette suit={card.suit} />
              <span className="tl-card-rank">{card.rank}</span>
            </>
          ) : isAction && (card.rank === "skip" || card.rank === "reverse" || card.rank === "draw2") ? (
            <ActionWeaponIcon rank={card.rank} />
          ) : (
            <WildTileGraphic isWild4={card.rank === "wild4"} />
          )}
        </span>
        {ribbonText ? <span className="tl-card-ribbon">{ribbonText}</span> : null}
      </span>

      <span className="tl-card-corner tl-card-corner--bottom num" aria-hidden="true">
        <span>{corner}</span>
        <SuitIcon suit={suitAttr} />
      </span>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        className={`tl-card ${sizeClass} ${clickableClass} ${className}`.trim()}
        data-card-id={card.id}
        data-suit={suitAttr}
        data-selected={selected ? "true" : "false"}
        data-playable={playable ? "true" : "false"}
        disabled={disabled}
        aria-label={getCardAriaLabel(card)}
        aria-pressed={selected}
        onClick={onClick}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onLostPointerCapture={onLostPointerCapture}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      className={`tl-card ${sizeClass} ${className}`.trim()}
      data-suit={suitAttr}
      aria-label={getCardAriaLabel(card)}
    >
      {content}
    </div>
  );
}
