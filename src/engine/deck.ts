import type { ActionRank, Card, NumberRank, Suit, WildRank } from "./types";

export const SUITS: readonly Suit[] = ["long", "phung", "lan", "quy"];

export const SUIT_LABELS_VI: Record<Suit, string> = {
  long: "Long",
  phung: "Phụng",
  lan: "Lân",
  quy: "Quy",
};

export const ACTION_LABELS_VI: Record<ActionRank | WildRank, string> = {
  skip: "Định Thân",
  reverse: "Đảo Cực",
  draw2: "Song Chưởng",
  wild: "Hoán Khí",
  wild4: "Linh Bạo",
};

const POSITIVE_NUMBERS: readonly NumberRank[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const SUIT_ACTIONS: readonly ActionRank[] = ["skip", "reverse", "draw2"];

export const CLASSIC_DECK_SIZE = 108;

export function createClassicDeck(): Card[] {
  const deck: Card[] = [];

  for (const suit of SUITS) {
    deck.push({
      id: `${suit}-0-a`,
      suit,
      rank: 0,
    });

    for (const num of POSITIVE_NUMBERS) {
      deck.push({ id: `${suit}-${num}-a`, suit, rank: num });
      deck.push({ id: `${suit}-${num}-b`, suit, rank: num });
    }

    for (const action of SUIT_ACTIONS) {
      deck.push({ id: `${suit}-${action}-a`, suit, rank: action });
      deck.push({ id: `${suit}-${action}-b`, suit, rank: action });
    }
  }

  for (let i = 0; i < 4; i += 1) {
    deck.push({ id: `wild-${i}`, suit: null, rank: "wild" });
    deck.push({ id: `wild4-${i}`, suit: null, rank: "wild4" });
  }

  return deck;
}

export function nextRandom(seed: number): { readonly value: number; readonly nextSeed: number } {
  const nextSeed = (seed + 0x6d2b79f5) >>> 0;
  let t = Math.imul(nextSeed ^ (nextSeed >>> 15), 1 | nextSeed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return { value, nextSeed };
}

export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    const step = nextRandom(state);
    state = step.nextSeed;
    return step.value;
  };
}

export function shuffleWithSeed(
  cards: readonly Card[],
  seed: number
): { readonly cards: Card[]; readonly nextSeed: number } {
  const copy = [...cards];
  let rngSeed = seed >>> 0;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const step = nextRandom(rngSeed);
    rngSeed = step.nextSeed;
    const j = Math.floor(step.value * (i + 1));
    const current = copy[i];
    const swap = copy[j];
    if (current !== undefined && swap !== undefined) {
      copy[i] = swap;
      copy[j] = current;
    }
  }
  return { cards: copy, nextSeed: rngSeed };
}

export function shuffleDeck(cards: readonly Card[], rng: () => number): Card[] {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const current = copy[i];
    const swap = copy[j];
    if (current !== undefined && swap !== undefined) {
      copy[i] = swap;
      copy[j] = current;
    }
  }
  return copy;
}
