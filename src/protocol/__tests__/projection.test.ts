import { describe, expect, it } from "vitest";
import { createGame, createPlayersForCount } from "../../engine";
import {
  allGuestsReady,
  isValidRoomCode,
  parseClientMessage,
  projectMatchForPlayer,
  type PublicSeatView,
} from "../index";

function makeSeat(overrides: Partial<PublicSeatView>): PublicSeatView {
  return {
    id: "p1",
    name: "Người chơi",
    avatarId: "dragon",
    seatIndex: 0,
    isBot: false,
    isConnected: true,
    ready: false,
    handCount: 0,
    calledDoKiep: false,
    ...overrides,
  };
}

describe("Protocol — Room Code, Readiness & Fog-of-War", () => {
  it("validates normalized uppercase room codes matching server rules", () => {
    expect(isValidRoomCode("ABY6GT")).toBe(true);
    expect(isValidRoomCode("SGN-TEST")).toBe(true);
    expect(isValidRoomCode("A1B2C3")).toBe(true);

    expect(isValidRoomCode("")).toBe(false);
    expect(isValidRoomCode("-ABC")).toBe(false);
    expect(isValidRoomCode("ABC-")).toBe(false);
    expect(isValidRoomCode("AB C")).toBe(false);
    expect(isValidRoomCode("aby6gt")).toBe(false);
    expect(isValidRoomCode("ABCDEFGHIJKLMNOPQ")).toBe(false);
  });

  it("gates readiness on connected non-host human guests only", () => {
    const seats = [
      makeSeat({ id: "host", seatIndex: 0, ready: false }),
      makeSeat({ id: "guest1", seatIndex: 1, ready: true }),
      makeSeat({ id: "guest2-offline", seatIndex: 2, isConnected: false, ready: false }),
      makeSeat({ id: "bot1", seatIndex: 3, isBot: true, ready: true }),
    ];
    expect(allGuestsReady(seats, "host")).toBe(true);

    const notReadySeats = [
      makeSeat({ id: "host", seatIndex: 0, ready: false }),
      makeSeat({ id: "guest1", seatIndex: 1, ready: false }),
    ];
    expect(allGuestsReady(notReadySeats, "host")).toBe(false);
  });

  it("projects match state with strict fog-of-war per recipient", () => {
    const players = createPlayersForCount(3, { name: "Chủ Bàn", avatarId: "dragon" });
    const state = {
      ...createGame({ seed: 2026, players, stackingEnabled: false }),
      pendingDrawnCardId: "test-drawn-card",
      pendingDrawCount: 4,
    };

    const p0View = projectMatchForPlayer(state, players[0]!.id);
    const p1View = projectMatchForPlayer(state, players[1]!.id);

    expect(p0View.myHand).toEqual(state.players[0]!.hand);
    expect(p1View.myHand).toEqual(state.players[1]!.hand);
    expect(p0View.myHand).not.toEqual(p1View.myHand);
    expect(p0View.drawPileCount).toBe(state.drawPile.length);
    expect(p0View.stackingEnabled).toBe(false);
    expect(p0View.pendingDrawCount).toBe(4);
    expect(p0View.pendingDrawnCardId).toBe("test-drawn-card");
    expect(p1View.pendingDrawnCardId).toBeNull();
    expect(p1View.playableCardIds).toEqual([]);

    const silentView = projectMatchForPlayer(state, players[0]!.id, false);
    expect(silentView.lastEvents).toEqual([]);
  });

  it("parses valid ClientMessages and rejects malformed payloads", () => {
    expect(
      parseClientMessage(
        JSON.stringify({
          type: "JoinRoom",
          payload: { playerName: "Minh", avatarId: "tiger", sessionToken: null },
        })
      )
    ).toEqual({
      type: "JoinRoom",
      payload: { playerName: "Minh", avatarId: "tiger", sessionToken: null },
    });

    expect(
      parseClientMessage(
        JSON.stringify({
          type: "PlayCard",
          payload: { cardId: "wild-1", chosenSuit: "phung" },
        })
      )
    ).toEqual({
      type: "PlayCard",
      payload: { cardId: "wild-1", chosenSuit: "phung" },
    });

    expect(
      parseClientMessage(
        JSON.stringify({
          type: "ConfigureRoom",
          payload: { stackingEnabled: false },
        })
      )
    ).toEqual({
      type: "ConfigureRoom",
      payload: { stackingEnabled: false },
    });

    expect(parseClientMessage("{bad json")).toBeNull();
    expect(parseClientMessage(JSON.stringify({ type: "UnknownMsg" }))).toBeNull();
    expect(
      parseClientMessage(
        JSON.stringify({
          type: "ChooseWildSuit",
          payload: { suit: "invalid-suit" },
        })
      )
    ).toBeNull();
    expect(
      parseClientMessage(
        JSON.stringify({
          type: "ConfigureRoom",
          payload: { maxPlayers: 3.5 },
        })
      )
    ).toBeNull();
    expect(
      parseClientMessage(
        JSON.stringify({
          type: "ConfigureRoom",
          payload: {},
        })
      )
    ).toBeNull();
    expect(
      parseClientMessage(
        JSON.stringify({
          type: "ConfigureRoom",
          payload: { stackingEnabled: "yes" },
        })
      )
    ).toBeNull();
  });
});
