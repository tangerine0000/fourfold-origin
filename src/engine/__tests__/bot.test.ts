import { describe, expect, it } from "vitest";
import { chooseBotMove, choosePreferredSuit, simulateGame } from "../bot";
import { DEFAULT_PLAYERS, createGame } from "../game";
import type { Card } from "../types";

describe("Bot AI & Headless Simulation", () => {
  it("picks the most frequent suit in hand deterministically", () => {
    const hand: Card[] = [
      { id: "1", suit: "quy", rank: 1 },
      { id: "2", suit: "quy", rank: 4 },
      { id: "3", suit: "lan", rank: 8 },
      { id: "4", suit: null, rank: "wild" },
    ];
    expect(choosePreferredSuit(hand)).toBe("quy");
  });

  it("penalizes a vulnerable Độ Kiếp! opponent before taking its turn", () => {
    const base = createGame({ seed: 42 });
    const state = {
      ...base,
      currentPlayerIndex: 1,
      vulnerableDoKiepPlayerId: "human",
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        ...base.players[idx]!,
        id: p.id,
        hand: idx === 0 ? [base.players[0]!.hand[0]!] : base.players[idx]!.hand,
      })),
    };

    const action = chooseBotMove(state, "bot-phung");
    expect(action).toEqual({ type: "penalize_do_kiep", targetPlayerId: "human" });
  });

  it("completes 30 seeded 4-bot matches deterministically for both stackingEnabled true and false", () => {
    for (const stackingEnabled of [true, false] as const) {
      for (let seed = 1; seed <= 30; seed += 1) {
        const result = simulateGame(seed * 97, 400, 4, stackingEnabled);
        expect(result.totalCards).toBe(108);
        expect(result.winnerId).not.toBeNull();
        expect(result.turns).toBeGreaterThan(0);
      }
    }

    const runA = simulateGame(2026);
    const runB = simulateGame(2026);
    expect(runA).toEqual(runB);
  });

  it("supports 2 through 6 players cleanly while conserving all 108 cards", () => {
    for (const count of [2, 3, 4, 5, 6] as const) {
      const result = simulateGame(500 + count, 500, count, true);
      expect(result.totalCards).toBe(108);
      expect(result.winnerId).not.toBeNull();
    }
  });
});
