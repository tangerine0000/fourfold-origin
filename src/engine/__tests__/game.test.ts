import { describe, expect, it } from "vitest";
import { createClassicDeck } from "../deck";
import {
  DEFAULT_PLAYERS,
  callDoKiep,
  canCallDoKiep,
  canPlayCard,
  chooseWildSuit,
  createGame,
  createPlayersForCount,
  drawCard,
  penalizeMissedDoKiep,
  playCard,
} from "../game";
import type { Card, GameState, RuleModeHooks } from "../types";

function makeCard(id: string, suit: Card["suit"], rank: Card["rank"]): Card {
  return { id, suit, rank };
}

function buildCustomState(overrides: Partial<GameState>): GameState {
  const base = createGame({ seed: 101 });
  return {
    ...base,
    players: DEFAULT_PLAYERS.map((p, idx) => ({
      id: p.id,
      name: p.name,
      isBot: p.isBot,
      avatarId: p.avatarId,
      hand: [
        makeCard(`p${idx}-1`, "long", 3),
        makeCard(`p${idx}-2`, "phung", 5),
        makeCard(`p${idx}-3`, "lan", 7),
      ],
      calledDoKiep: false,
    })),
    discardPile: [makeCard("top-start", "long", 4)],
    drawPile: createClassicDeck().slice(0, 20),
    activeSuit: "long",
    currentPlayerIndex: 0,
    direction: 1,
    phase: "playing",
    pendingWild: null,
    skippedPlayerId: null,
    vulnerableDoKiepPlayerId: null,
    winnerId: null,
    ...overrides,
  };
}

describe("Rule Engine — Core Edge Cases", () => {
  it("deals 7 cards to 4 players and starts with a numbered card on discard pile", () => {
    const state = createGame({ seed: 777 });
    expect(state.mode).toBe("classic");
    expect(state.players).toHaveLength(4);
    for (const p of state.players) {
      expect(p.hand).toHaveLength(7);
    }
    const top = state.discardPile[state.discardPile.length - 1];
    expect(top).toBeDefined();
    expect(typeof top?.rank).toBe("number");
    expect(state.activeSuit).toBe(top?.suit);
    const total =
      state.drawPile.length +
      state.discardPile.length +
      state.players.reduce((acc, p) => acc + p.hand.length, 0);
    expect(total).toBe(108);
  });

  it("handles Định Thân (skip) by skipping next seat and setting skippedPlayerId", () => {
    const skipCard = makeCard("long-skip-test", "long", "skip");
    const state = buildCustomState({
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand: idx === 0 ? [skipCard, makeCard("h-extra", "lan", 2)] : [makeCard(`b${idx}`, "quy", 9)],
        calledDoKiep: false,
      })),
    });

    const next = playCard(state, "human", skipCard.id);
    expect(next.skippedPlayerId).toBe("bot-phung");
    expect(next.currentPlayerIndex).toBe(2);
    expect(next.lastEvents.some((e) => e.type === "turn_skipped" && e.targetPlayerId === "bot-phung")).toBe(
      true
    );
  });

  it("handles Đảo Cực (reverse) in 4-player and 2-player matches", () => {
    const revCard = makeCard("long-rev-test", "long", "reverse");
    const state4 = buildCustomState({
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand: idx === 0 ? [revCard, makeCard("h-2", "lan", 9)] : [makeCard(`b${idx}`, "quy", 9)],
        calledDoKiep: false,
      })),
    });

    const after4 = playCard(state4, "human", revCard.id);
    expect(after4.direction).toBe(-1);
    expect(after4.currentPlayerIndex).toBe(3);

    const state2 = buildCustomState({
      players: [
        {
          id: "human",
          name: "Bạn",
          isBot: false,
          avatarId: "dragon",
          hand: [revCard, makeCard("h-2", "lan", 9)],
          calledDoKiep: false,
        },
        {
          id: "bot-1",
          name: "Hỏa Phụng",
          isBot: true,
          avatarId: "rooster",
          hand: [makeCard("b-1", "quy", 9)],
          calledDoKiep: false,
        },
      ],
    });

    const after2 = playCard(state2, "human", revCard.id);
    expect(after2.direction).toBe(-1);
    expect(after2.currentPlayerIndex).toBe(0);
    expect(after2.skippedPlayerId).toBe("bot-1");
  });

  it("handles Song Chưởng (+2) with discard-pile reshuffle when drawPile is low", () => {
    const draw2Card = makeCard("long-draw2-test", "long", "draw2");
    const state = buildCustomState({
      drawPile: [makeCard("draw-only-1", "quy", 1)],
      discardPile: [
        makeCard("old-1", "phung", 2),
        makeCard("old-2", "lan", 6),
        makeCard("top-long", "long", 8),
      ],
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand: idx === 0 ? [draw2Card, makeCard("h-2", "lan", 9)] : [makeCard(`b${idx}`, "quy", 9)],
        calledDoKiep: false,
      })),
    });

    const next = playCard(state, "human", draw2Card.id);
    expect(next.players[1]?.hand).toHaveLength(3);
    expect(next.skippedPlayerId).toBe("bot-phung");
    expect(next.currentPlayerIndex).toBe(2);
    expect(next.discardPile).toHaveLength(1);
    expect(next.discardPile[0]?.id).toBe(draw2Card.id);
    expect(next.lastEvents.some((e) => e.type === "deck_reshuffled")).toBe(true);
    expect(
      next.lastEvents.some(
        (e) => e.type === "cards_drawn" && e.playerId === "bot-phung" && e.count === 2 && e.reason === "draw2"
      )
    ).toBe(true);
  });

  it("handles Hoán Khí (wild) interactive awaiting_suit and chooseWildSuit flow", () => {
    const wildCard = makeCard("wild-test", null, "wild");
    const state = buildCustomState({
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand: idx === 0 ? [wildCard, makeCard("h-2", "quy", 5)] : [makeCard(`b${idx}`, "quy", 9)],
        calledDoKiep: false,
      })),
    });

    const awaiting = playCard(state, "human", wildCard.id);
    expect(awaiting.phase).toBe("awaiting_suit");
    expect(awaiting.pendingWild?.card.id).toBe(wildCard.id);
    expect(awaiting.currentPlayerIndex).toBe(0);

    const resolved = chooseWildSuit(awaiting, "human", "quy");
    expect(resolved.phase).toBe("playing");
    expect(resolved.activeSuit).toBe("quy");
    expect(resolved.pendingWild).toBeNull();
    expect(resolved.currentPlayerIndex).toBe(1);
  });

  it("handles Linh Bạo (wild4) suit change, +4 draw, and skipping target", () => {
    const wild4Card = makeCard("wild4-test", null, "wild4");
    const state = buildCustomState({
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand: idx === 0 ? [wild4Card, makeCard("h-2", "lan", 9)] : [makeCard(`b${idx}`, "quy", 9)],
        calledDoKiep: false,
      })),
    });

    const next = playCard(state, "human", wild4Card.id, "lan");
    expect(next.phase).toBe("playing");
    expect(next.activeSuit).toBe("lan");
    expect(next.players[1]?.hand).toHaveLength(5);
    expect(next.skippedPlayerId).toBe("bot-phung");
    expect(next.currentPlayerIndex).toBe(2);
    expect(
      next.lastEvents.some(
        (e) => e.type === "cards_drawn" && e.playerId === "bot-phung" && e.count === 4 && e.reason === "wild4"
      )
    ).toBe(true);
  });

  it("enforces Độ Kiếp! callout and applies +2 penalty if missed", () => {
    const play1 = makeCard("h-play-1", "long", 9);
    const lastCard = makeCard("h-last", "phung", 4);
    const state = buildCustomState({
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand: idx === 0 ? [play1, lastCard] : [makeCard(`b${idx}`, "long", 1)],
        calledDoKiep: false,
      })),
    });

    expect(canCallDoKiep(state, "human")).toBe(true);

    // Case A: player forgets Độ Kiếp before playing down to 1 card -> vulnerable
    const afterForgot = playCard(state, "human", play1.id);
    expect(afterForgot.players[0]?.hand).toHaveLength(1);
    expect(afterForgot.vulnerableDoKiepPlayerId).toBe("human");

    const penalized = penalizeMissedDoKiep(afterForgot, "human");
    expect(penalized.players[0]?.hand).toHaveLength(3);
    expect(penalized.vulnerableDoKiepPlayerId).toBeNull();
    expect(
      penalized.lastEvents.some((e) => e.type === "do_kiep_penalty" && e.playerId === "human" && e.penalty === 2)
    ).toBe(true);

    // Case B: player calls Độ Kiếp first -> safe at 1 card
    const called = callDoKiep(state, "human");
    const afterSafePlay = playCard(called, "human", play1.id);
    expect(afterSafePlay.players[0]?.hand).toHaveLength(1);
    expect(afterSafePlay.players[0]?.calledDoKiep).toBe(true);
    expect(afterSafePlay.vulnerableDoKiepPlayerId).toBeNull();
  });

  it("declares Viên Mãn when last card is played and locks subsequent moves", () => {
    const lastCard = makeCard("h-win", "long", 9);
    const state = buildCustomState({
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand: idx === 0 ? [lastCard] : [makeCard(`b${idx}`, "long", 2)],
        calledDoKiep: true,
      })),
    });

    const won = playCard(state, "human", lastCard.id);
    expect(won.phase).toBe("finished");
    expect(won.winnerId).toBe("human");
    expect(won.lastEvents.some((e) => e.type === "game_won" && e.winnerId === "human")).toBe(true);

    // Subsequent draw/play calls are ignored once finished
    expect(drawCard(won, "bot-phung")).toBe(won);
  });

  it("supports extensible RuleModeHooks for future 'tu-linh-skills' mode", () => {
    const customCard = makeCard("quy-5-custom", "quy", 5);
    const hooks: RuleModeHooks = {
      mode: "tu-linh-skills",
      onCanPlayCard: (_state, _playerId, card) => card.suit === "quy" || undefined,
    };

    const state = buildCustomState({
      mode: "tu-linh-skills",
      activeSuit: "long",
      discardPile: [makeCard("top-long", "long", 9)],
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand: idx === 0 ? [customCard] : [makeCard(`b${idx}`, "long", 1)],
        calledDoKiep: false,
      })),
    });

    expect(canPlayCard(state, "human", customCard)).toBe(false);
    expect(canPlayCard(state, "human", customCard, hooks)).toBe(true);
  });

  it("clamps createPlayersForCount to 2..6 and preserves 108-card deal invariants", () => {
    expect(createPlayersForCount(1)).toHaveLength(2);
    expect(createPlayersForCount(8)).toHaveLength(6);

    const expectedDrawCounts: ReadonlyArray<readonly [number, number]> = [
      [2, 93],
      [3, 86],
      [4, 79],
      [5, 72],
      [6, 65],
    ];

    for (const [count, expectedDraw] of expectedDrawCounts) {
      const players = createPlayersForCount(count);
      const state = createGame({ seed: 300 + count, players });
      expect(state.players).toHaveLength(count);
      expect(state.drawPile).toHaveLength(expectedDraw);
      expect(state.discardPile).toHaveLength(1);
    }
  });
});
