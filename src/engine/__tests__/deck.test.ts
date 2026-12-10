import { describe, expect, it } from "vitest";
import {
  ACTION_LABELS_VI,
  CLASSIC_DECK_SIZE,
  SUITS,
  SUIT_LABELS_VI,
  createClassicDeck,
  createSeededRng,
  shuffleDeck,
} from "../deck";

describe("createClassicDeck", () => {
  it("builds exactly 108 unique cards across 4 Tứ Linh suits and wilds", () => {
    const deck = createClassicDeck();
    expect(deck).toHaveLength(CLASSIC_DECK_SIZE);

    const uniqueIds = new Set(deck.map((c) => c.id));
    expect(uniqueIds.size).toBe(108);

    for (const suit of SUITS) {
      const suitCards = deck.filter((c) => c.suit === suit);
      expect(suitCards).toHaveLength(25);

      expect(suitCards.filter((c) => c.rank === 0)).toHaveLength(1);
      for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9] as const) {
        expect(suitCards.filter((c) => c.rank === n)).toHaveLength(2);
      }
      for (const action of ["skip", "reverse", "draw2"] as const) {
        expect(suitCards.filter((c) => c.rank === action)).toHaveLength(2);
      }
    }

    const wildCards = deck.filter((c) => c.suit === null);
    expect(wildCards).toHaveLength(8);
    expect(wildCards.filter((c) => c.rank === "wild")).toHaveLength(4);
    expect(wildCards.filter((c) => c.rank === "wild4")).toHaveLength(4);
  });

  it("exposes original Vietnamese labels for suits and action cards", () => {
    expect(SUIT_LABELS_VI).toEqual({
      long: "Long",
      phung: "Phụng",
      lan: "Lân",
      quy: "Quy",
    });
    expect(ACTION_LABELS_VI).toEqual({
      skip: "Định Thân",
      reverse: "Đảo Cực",
      draw2: "Song Chưởng",
      wild: "Hoán Khí",
      wild4: "Linh Bạo",
    });
  });
});

describe("shuffleDeck", () => {
  it("is deterministic for a fixed seed and preserves every card without mutating input", () => {
    const deck = createClassicDeck();
    const originalIds = deck.map((c) => c.id);

    const first = shuffleDeck(deck, createSeededRng(2026));
    const second = shuffleDeck(deck, createSeededRng(2026));
    const different = shuffleDeck(deck, createSeededRng(99));

    expect(deck.map((c) => c.id)).toEqual(originalIds);
    expect(first.map((c) => c.id)).toEqual(second.map((c) => c.id));
    expect(first.map((c) => c.id)).not.toEqual(originalIds);
    expect(first.map((c) => c.id)).not.toEqual(different.map((c) => c.id));

    expect([...first.map((c) => c.id)].sort()).toEqual([...originalIds].sort());
  });
});
