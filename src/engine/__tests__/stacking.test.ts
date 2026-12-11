import { describe, expect, it } from "vitest";
import { chooseBotMove } from "../bot";
import { createClassicDeck } from "../deck";
import {
  DEFAULT_PLAYERS,
  callDoKiep,
  canCallDoKiep,
  canPassTurn,
  canPlayCard,
  chooseWildSuit,
  createGame,
  drawCard,
  passTurn,
  penalizeMissedDoKiep,
  playCard,
} from "../game";
import type { Card, GameState } from "../types";

function makeCard(id: string, suit: Card["suit"], rank: Card["rank"]): Card {
  return { id, suit, rank };
}

function buildStackState(overrides: Partial<GameState> = {}): GameState {
  const base = createGame({ seed: 202 });
  return {
    ...base,
    stackingEnabled: true,
    pendingDrawCount: 0,
    discardPile: [makeCard("top-start", "long", 4)],
    drawPile: createClassicDeck().slice(0, 24),
    activeSuit: "long",
    currentPlayerIndex: 0,
    direction: 1,
    phase: "playing",
    pendingWild: null,
    pendingDrawnCardId: null,
    skippedPlayerId: null,
    vulnerableDoKiepPlayerId: null,
    winnerId: null,
    ...overrides,
  };
}

describe("Stacking Rules (Luật Cộng Dồn)", () => {
  it("initializes createGame with stackingEnabled true and pendingDrawCount 0 by default", () => {
    const state = createGame({ seed: 123 });
    expect(state.stackingEnabled).toBe(true);
    expect(state.pendingDrawCount).toBe(0);
  });

  it("stacks +2 -> +2 -> +2 across any suits and advances 1 seat per play", () => {
    const p0Draw2 = makeCard("h-d2", "long", "draw2");
    const p1Draw2 = makeCard("b1-d2", "phung", "draw2");
    const p2Draw2 = makeCard("b2-d2", "quy", "draw2");

    const state = buildStackState({
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand:
          idx === 0
            ? [p0Draw2, makeCard("h-x", "lan", 3)]
            : idx === 1
              ? [p1Draw2, makeCard("b1-x", "lan", 4)]
              : idx === 2
                ? [p2Draw2, makeCard("b2-x", "lan", 5)]
                : [makeCard("b3-x", "lan", 6)],
        calledDoKiep: false,
      })),
    });

    const s1 = playCard(state, "human", p0Draw2.id);
    expect(s1.pendingDrawCount).toBe(2);
    expect(s1.currentPlayerIndex).toBe(1);
    expect(s1.skippedPlayerId).toBeNull();
    expect(s1.players[1]?.hand).toHaveLength(2);
    expect(s1.lastEvents).toContainEqual({
      type: "draw_stacked",
      playerId: "human",
      added: 2,
      total: 2,
      targetPlayerId: "bot-phung",
    });

    const s2 = playCard(s1, "bot-phung", p1Draw2.id);
    expect(s2.pendingDrawCount).toBe(4);
    expect(s2.activeSuit).toBe("phung");
    expect(s2.currentPlayerIndex).toBe(2);

    const s3 = playCard(s2, "bot-lan", p2Draw2.id);
    expect(s3.pendingDrawCount).toBe(6);
    expect(s3.activeSuit).toBe("quy");
    expect(s3.currentPlayerIndex).toBe(3);
  });

  it("stacks +2 -> +4 interactively and inline, updating activeSuit", () => {
    const p0Draw2 = makeCard("h-d2", "long", "draw2");
    const p1Wild4 = makeCard("b1-w4", null, "wild4");
    const p2Wild4 = makeCard("b2-w4", null, "wild4");

    const state = buildStackState({
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand:
          idx === 0
            ? [p0Draw2, makeCard("h-x", "lan", 3)]
            : idx === 1
              ? [p1Wild4, makeCard("b1-x", "quy", 4)]
              : idx === 2
                ? [p2Wild4, makeCard("b2-x", "lan", 5)]
                : [makeCard("b3-x", "lan", 6)],
        calledDoKiep: false,
      })),
    });

    const s1 = playCard(state, "human", p0Draw2.id);
    const awaiting = playCard(s1, "bot-phung", p1Wild4.id);
    expect(awaiting.phase).toBe("awaiting_suit");
    expect(awaiting.pendingDrawCount).toBe(2);

    const s2 = chooseWildSuit(awaiting, "bot-phung", "lan");
    expect(s2.phase).toBe("playing");
    expect(s2.activeSuit).toBe("lan");
    expect(s2.pendingDrawCount).toBe(6);
    expect(s2.currentPlayerIndex).toBe(2);

    const s3 = playCard(s2, "bot-lan", p2Wild4.id, "quy");
    expect(s3.pendingDrawCount).toBe(10);
    expect(s3.activeSuit).toBe("quy");
    expect(s3.currentPlayerIndex).toBe(3);
  });

  it("allows +2 on +4 ONLY when matching activeSuit, then allows any +2 on that +2", () => {
    const p0Wild4 = makeCard("h-w4", null, "wild4");
    const p1MatchingDraw2 = makeCard("b1-d2-quy", "quy", "draw2");
    const p1WrongSuitDraw2 = makeCard("b1-d2-long", "long", "draw2");
    const p2AnyDraw2 = makeCard("b2-d2-phung", "phung", "draw2");

    const state = buildStackState({
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand:
          idx === 0
            ? [p0Wild4, makeCard("h-x", "lan", 3)]
            : idx === 1
              ? [p1WrongSuitDraw2, p1MatchingDraw2]
              : idx === 2
                ? [p2AnyDraw2, makeCard("b2-x", "lan", 5)]
                : [makeCard("b3-x", "lan", 6)],
        calledDoKiep: false,
      })),
    });

    const s1 = playCard(state, "human", p0Wild4.id, "quy");
    expect(s1.pendingDrawCount).toBe(4);
    expect(s1.activeSuit).toBe("quy");

    expect(canPlayCard(s1, "bot-phung", p1WrongSuitDraw2)).toBe(false);
    expect(playCard(s1, "bot-phung", p1WrongSuitDraw2.id)).toBe(s1);
    expect(canPlayCard(s1, "bot-phung", p1MatchingDraw2)).toBe(true);

    const s2 = playCard(s1, "bot-phung", p1MatchingDraw2.id);
    expect(s2.pendingDrawCount).toBe(6);
    expect(s2.activeSuit).toBe("quy");
    expect(s2.currentPlayerIndex).toBe(2);

    // Top discard is now draw2, so any suit +2 may counter-stack next
    expect(canPlayCard(s2, "bot-lan", p2AnyDraw2)).toBe(true);
    const s3 = playCard(s2, "bot-lan", p2AnyDraw2.id);
    expect(s3.pendingDrawCount).toBe(8);
    expect(s3.activeSuit).toBe("phung");
  });

  it("blocks non-draw cards and passTurn while pendingDrawCount > 0", () => {
    const p0Draw2 = makeCard("h-d2", "long", "draw2");
    const numCard = makeCard("b1-num", "long", 8);
    const skipCard = makeCard("b1-skip", "long", "skip");
    const revCard = makeCard("b1-rev", "long", "reverse");
    const wildCard = makeCard("b1-wild", null, "wild");

    const state = buildStackState({
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand:
          idx === 0
            ? [p0Draw2, makeCard("h-x", "lan", 3)]
            : idx === 1
              ? [numCard, skipCard, revCard, wildCard]
              : [makeCard(`b${idx}-x`, "lan", 6)],
        calledDoKiep: false,
      })),
    });

    const s1 = playCard(state, "human", p0Draw2.id);
    for (const blocked of [numCard, skipCard, revCard, wildCard]) {
      expect(canPlayCard(s1, "bot-phung", blocked)).toBe(false);
    }
    expect(canPassTurn(s1, "bot-phung")).toBe(false);
    expect(passTurn(s1, "bot-phung")).toBe(s1);
  });

  it("draws full stack penalty on drawCard, resets stack, disallows pass, and conserves cards on empty piles", () => {
    const p1Stackable = makeCard("b1-d2", "phung", "draw2");
    const state = buildStackState({
      pendingDrawCount: 6,
      currentPlayerIndex: 1,
      discardPile: [
        makeCard("old-1", "quy", 1),
        makeCard("old-2", "lan", 2),
        makeCard("top-d2", "long", "draw2"),
      ],
      drawPile: [makeCard("d-1", "long", 3), makeCard("d-2", "phung", 5)],
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand: idx === 1 ? [p1Stackable] : [makeCard(`p${idx}-x`, "lan", 7)],
        calledDoKiep: true,
      })),
    });

    // Player 1 voluntarily accepts penalty even though holding p1Stackable
    const afterPenalty = drawCard(state, "bot-phung");
    expect(afterPenalty.pendingDrawCount).toBe(0);
    expect(afterPenalty.pendingDrawnCardId).toBeNull();
    expect(afterPenalty.currentPlayerIndex).toBe(2);
    expect(afterPenalty.players[1]?.hand).toHaveLength(5); // 1 initial + 4 available (2 draw + 2 recycled)
    expect(afterPenalty.players[1]?.calledDoKiep).toBe(false);
    expect(afterPenalty.lastEvents).toContainEqual({
      type: "cards_drawn",
      playerId: "bot-phung",
      count: 4,
      reason: "stack_penalty",
    });
    expect(afterPenalty.drawPile).toHaveLength(0);
    expect(afterPenalty.discardPile).toHaveLength(1);
  });

  it("wins immediately when playing +2 or +4 as final card", () => {
    const p0Draw2 = makeCard("h-d2", "long", "draw2");
    const p1Wild4 = makeCard("b1-w4", null, "wild4");
    const state = buildStackState({
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand:
          idx === 0
            ? [p0Draw2, makeCard("h-x", "lan", 3)]
            : idx === 1
              ? [p1Wild4]
              : [makeCard(`b${idx}-x`, "lan", 6)],
        calledDoKiep: idx === 1,
      })),
    });

    const s1 = playCard(state, "human", p0Draw2.id);
    expect(s1.pendingDrawCount).toBe(2);

    const won = playCard(s1, "bot-phung", p1Wild4.id);
    expect(won.phase).toBe("finished");
    expect(won.winnerId).toBe("bot-phung");
    expect(won.pendingDrawCount).toBe(0);
    expect(won.lastEvents.some((e) => e.type === "game_won" && e.winnerId === "bot-phung")).toBe(true);
  });

  it("integrates Độ Kiếp! validation and catch penalty without dropping pendingDrawCount", () => {
    const p0Draw2 = makeCard("h-d2", "long", "draw2");
    const p0Dead = makeCard("h-dead", "quy", 9);
    const p1Draw2 = makeCard("b1-d2", "phung", "draw2");
    const p1Extra = makeCard("b1-extra", "lan", 3);

    const state = buildStackState({
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand:
          idx === 0
            ? [p0Draw2, p0Dead]
            : idx === 1
              ? [p1Draw2, p1Extra]
              : [makeCard(`b${idx}-x`, "lan", 6)],
        calledDoKiep: false,
      })),
    });

    // Human plays +2 at 2 cards without calling Độ Kiếp -> drops to 1 vulnerable while stack is +2
    const afterPlay = playCard(state, "human", p0Draw2.id);
    expect(afterPlay.pendingDrawCount).toBe(2);
    expect(afterPlay.vulnerableDoKiepPlayerId).toBe("human");

    // Next player holds 2 cards including a valid counter-stack -> canCallDoKiep is true
    expect(canCallDoKiep(afterPlay, "bot-phung")).toBe(true);
    const called = callDoKiep(afterPlay, "bot-phung");
    expect(called.players[1]?.calledDoKiep).toBe(true);

    // Catching human applies +2 penalty to human while preserving pendingDrawCount for bot-phung
    const caught = penalizeMissedDoKiep(afterPlay, "human");
    expect(caught.players[0]?.hand).toHaveLength(3);
    expect(caught.pendingDrawCount).toBe(2);
    expect(caught.vulnerableDoKiepPlayerId).toBeNull();
  });

  it("guides bot AI to counter with +2 before +4, use matching-suit +2 on +4, and draw otherwise", () => {
    const d2Quy = makeCard("b1-d2-quy", "quy", "draw2");
    const d2Long = makeCard("b1-d2-long", "long", "draw2");
    const wild4 = makeCard("b1-w4", null, "wild4");
    const filler = makeCard("b1-filler", "lan", 3);

    const stackOnDraw2 = buildStackState({
      pendingDrawCount: 2,
      currentPlayerIndex: 1,
      activeSuit: "long",
      discardPile: [makeCard("top-d2", "long", "draw2")],
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand: idx === 1 ? [wild4, d2Quy, filler] : [makeCard(`p${idx}-x`, "quy", 9)],
        calledDoKiep: false,
      })),
    });
    expect(chooseBotMove(stackOnDraw2, "bot-phung")).toEqual({ type: "play", cardId: d2Quy.id });

    const stackOnWild4 = buildStackState({
      pendingDrawCount: 4,
      currentPlayerIndex: 1,
      activeSuit: "quy",
      discardPile: [makeCard("top-w4", null, "wild4")],
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand: idx === 1 ? [d2Long, d2Quy, filler] : [makeCard(`p${idx}-x`, "quy", 9)],
        calledDoKiep: false,
      })),
    });
    expect(chooseBotMove(stackOnWild4, "bot-phung")).toEqual({ type: "play", cardId: d2Quy.id });

    const cannotCounter = buildStackState({
      pendingDrawCount: 4,
      currentPlayerIndex: 1,
      activeSuit: "quy",
      discardPile: [makeCard("top-w4", null, "wild4")],
      players: DEFAULT_PLAYERS.map((p, idx) => ({
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        avatarId: p.avatarId,
        hand:
          idx === 1
            ? [d2Long, makeCard("b1-n", "quy", 8), filler]
            : [makeCard(`p${idx}-x`, "quy", 9)],
        calledDoKiep: false,
      })),
    });
    expect(chooseBotMove(cannotCounter, "bot-phung")).toEqual({ type: "draw" });
  });
});
