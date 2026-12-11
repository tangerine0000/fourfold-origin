import { Modal, Sheet, SheetBody, SheetHead } from "tabletop-ui/react";
import { SUITS, SUIT_LABELS_VI, type Suit } from "../engine";
import { SuitIcon } from "./CardIcons";

export interface WildSuitPickerProps {
  readonly open: boolean;
  readonly isWild4: boolean;
  readonly pendingDrawCount?: number;
  readonly stackingEnabled?: boolean;
  readonly onPickSuit: (suit: Suit) => void;
}

export function WildSuitPicker({
  open,
  isWild4,
  pendingDrawCount = 0,
  stackingEnabled = false,
  onPickSuit,
}: WildSuitPickerProps) {
  const stackedTotal = isWild4 && stackingEnabled && pendingDrawCount > 0 ? pendingDrawCount + 4 : null;

  return (
    <Modal
      open={open}
      onClose={() => {}}
      label="Chọn hệ Tứ Linh"
      closeOnBackdrop={false}
      closeOnEscape={false}
    >
      <Sheet size="sm">
        <SheetHead tone="dark">
          <h2>{stackedTotal !== null ? `Linh Bạo (+4 · Tổng +${stackedTotal})` : isWild4 ? "Linh Bạo (+4)" : "Hoán Khí"}</h2>
          <p className="tl-sub-text pt-1">Chọn linh khí tiếp theo cho bàn đấu</p>
        </SheetHead>

        <SheetBody>
          <div className="tl-wild-wheel" role="group" aria-label="Chọn hệ Tứ Linh">
            {SUITS.map((suit) => (
              <button
                key={suit}
                type="button"
                className="tl-wild-quadrant"
                data-suit={suit}
                onClick={() => onPickSuit(suit)}
              >
                <SuitIcon suit={suit} className="w-8 h-8" />
                <span>{SUIT_LABELS_VI[suit]}</span>
              </button>
            ))}
          </div>
        </SheetBody>
      </Sheet>
    </Modal>
  );
}
