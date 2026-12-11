import { Button, Modal, Sheet, SheetBody, SheetHead } from "tabletop-ui/react";
import type { Card as CardModel } from "../engine";
import { Card } from "./Card";

export interface CardGalleryModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

const ACTION_CARDS: readonly CardModel[] = [
  { id: "gal-skip-long", suit: "long", rank: "skip" },
  { id: "gal-rev-phung", suit: "phung", rank: "reverse" },
  { id: "gal-draw2-lan", suit: "lan", rank: "draw2" },
  { id: "gal-skip-quy", suit: "quy", rank: "skip" },
];

const WILD_CARDS: readonly CardModel[] = [
  { id: "gal-wild", suit: null, rank: "wild" },
  { id: "gal-wild4", suit: null, rank: "wild4" },
];

const BEAST_NUMBER_CARDS: readonly CardModel[] = [
  { id: "gal-long-8", suit: "long", rank: 8 },
  { id: "gal-phung-7", suit: "phung", rank: 7 },
  { id: "gal-lan-6", suit: "lan", rank: 6 },
  { id: "gal-quy-5", suit: "quy", rank: 5 },
];

export function CardGalleryModal({ open, onClose }: CardGalleryModalProps) {
  return (
    <Modal open={open} onClose={onClose} label="Bộ sưu tập lá bài Tứ Linh">
      <Sheet size="lg">
        <SheetHead tone="dark">
          <h2>Thư Viện Lá Bài</h2>
        </SheetHead>

        <SheetBody className="text-ink">
          <section className="flex flex-col gap-2">
            <strong className="font-bold text-ink">Lá Chức Năng Theo Hệ</strong>
            <div className="flex flex-wrap justify-center gap-3">
              {ACTION_CARDS.map((card) => (
                <Card key={card.id} card={card} size="md" />
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <strong className="font-bold text-ink">Lá Vạn Năng &amp; Mặt Sau</strong>
            <div className="flex flex-wrap justify-center gap-3">
              {WILD_CARDS.map((card) => (
                <Card key={card.id} card={card} size="md" />
              ))}
              <Card faceDown size="md" />
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <strong className="font-bold text-ink">4 Linh Thú (Lá Số)</strong>
            <div className="flex flex-wrap justify-center gap-3">
              {BEAST_NUMBER_CARDS.map((card) => (
                <Card key={card.id} card={card} size="md" />
              ))}
            </div>
          </section>
        </SheetBody>

        <div className="tl-modal-footer">
          <Button variant="primary" wide onClick={onClose}>
            Đóng
          </Button>
        </div>
      </Sheet>
    </Modal>
  );
}
