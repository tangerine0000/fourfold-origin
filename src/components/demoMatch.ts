import { SUITS, createGame, createPlayersForCount, type Card, type GameState } from "../engine";

function takeCard(pool: Card[], predicate: (card: Card) => boolean): Card | undefined {
  const idx = pool.findIndex(predicate);
  if (idx < 0) return undefined;
  const [picked] = pool.splice(idx, 1);
  return picked;
}

/**
 * Builds an offline match guaranteed to showcase playable action and wild cards
 * in the human player's opening hand for interactive review while preserving all 108 unique cards.
 */
export function createDemoMatch(playerCount: number): GameState {
  const seed = (Date.now() ^ 0x9e3779b9) >>> 0;
  const base = createGame({ seed, players: createPlayersForCount(playerCount) });
  const topDiscard = base.discardPile[base.discardPile.length - 1];
  if (!topDiscard) return base;

  const activeSuit = base.activeSuit;
  const otherSuits = SUITS.filter((suit) => suit !== activeSuit);
  const altSuit1 = otherSuits[0] ?? activeSuit;
  const altSuit2 = otherSuits[1] ?? activeSuit;

  const pool: Card[] = [
    ...base.players.flatMap((player) => player.hand),
    ...base.drawPile,
  ];

  const desiredHumanHand = [
    takeCard(pool, (card) => card.suit === activeSuit && card.rank === "skip"),
    takeCard(pool, (card) => card.suit === activeSuit && card.rank === "reverse"),
    takeCard(pool, (card) => card.suit === activeSuit && card.rank === "draw2"),
    takeCard(pool, (card) => card.rank === "wild"),
    takeCard(pool, (card) => card.rank === "wild4"),
    takeCard(pool, (card) => card.suit === altSuit1 && card.rank === topDiscard.rank),
    takeCard(pool, (card) => card.suit === altSuit2 && card.rank === topDiscard.rank),
  ].filter((card): card is Card => card !== undefined);

  while (desiredHumanHand.length < 7 && pool.length > 0) {
    const fallback = pool.shift();
    if (fallback) desiredHumanHand.push(fallback);
  }

  const nextPlayers = base.players.map((player) => {
    if (player.id === "human") {
      return { ...player, hand: desiredHumanHand };
    }
    return { ...player, hand: pool.splice(0, 7) };
  });

  return {
    ...base,
    players: nextPlayers,
    drawPile: pool,
  };
}
