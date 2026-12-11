export type Suit = "long" | "phung" | "lan" | "quy";

export type NumberRank = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type ActionRank = "skip" | "reverse" | "draw2";

export type WildRank = "wild" | "wild4";

export type CardRank = NumberRank | ActionRank | WildRank;

export interface Card {
  readonly id: string;
  readonly suit: Suit | null;
  readonly rank: CardRank;
}

export type GameMode = "classic" | "tu-linh-skills";

export type TurnDirection = 1 | -1;

export type GamePhase = "playing" | "awaiting_suit" | "finished";

export type DrawReason = "draw" | "draw2" | "wild4" | "stack_penalty" | "do_kiep_penalty";

export interface PlayerConfig {
  readonly id: string;
  readonly name: string;
  readonly isBot: boolean;
  readonly avatarId: string;
}

export interface PlayerState {
  readonly id: string;
  readonly name: string;
  readonly isBot: boolean;
  readonly avatarId: string;
  readonly hand: readonly Card[];
  readonly calledDoKiep: boolean;
}

export interface PendingWildChoice {
  readonly playerId: string;
  readonly card: Card;
}

export type GameEvent =
  | { readonly type: "game_started" }
  | {
      readonly type: "card_played";
      readonly playerId: string;
      readonly card: Card;
      readonly targetPlayerId?: string;
    }
  | {
      readonly type: "cards_drawn";
      readonly playerId: string;
      readonly count: number;
      readonly reason: DrawReason;
    }
  | {
      readonly type: "draw_stacked";
      readonly playerId: string;
      readonly added: 2 | 4;
      readonly total: number;
      readonly targetPlayerId: string;
    }
  | {
      readonly type: "turn_skipped";
      readonly sourcePlayerId: string;
      readonly targetPlayerId: string;
    }
  | {
      readonly type: "direction_reversed";
      readonly playerId: string;
      readonly direction: TurnDirection;
    }
  | {
      readonly type: "suit_changed";
      readonly playerId: string;
      readonly suit: Suit;
      readonly via: "wild" | "wild4";
    }
  | { readonly type: "do_kiep_called"; readonly playerId: string }
  | {
      readonly type: "do_kiep_penalty";
      readonly playerId: string;
      readonly penalty: number;
    }
  | { readonly type: "deck_reshuffled"; readonly count: number }
  | { readonly type: "turn_passed"; readonly playerId: string }
  | { readonly type: "game_won"; readonly winnerId: string };

export interface GameState {
  readonly mode: GameMode;
  readonly stackingEnabled: boolean;
  readonly phase: GamePhase;
  readonly players: readonly PlayerState[];
  readonly currentPlayerIndex: number;
  readonly direction: TurnDirection;
  readonly drawPile: readonly Card[];
  readonly discardPile: readonly Card[];
  readonly activeSuit: Suit;
  readonly pendingWild: PendingWildChoice | null;
  readonly pendingDrawnCardId: string | null;
  readonly pendingDrawCount: number;
  readonly skippedPlayerId: string | null;
  readonly vulnerableDoKiepPlayerId: string | null;
  readonly turnNumber: number;
  readonly winnerId: string | null;
  readonly lastEvents: readonly GameEvent[];
  readonly rngState: number;
}

export interface RuleModeHooks {
  readonly mode: GameMode;
  onCanPlayCard?: (state: GameState, playerId: string, card: Card) => boolean | undefined;
  onTurnStart?: (state: GameState) => GameState;
  onCardPlayed?: (state: GameState, playerId: string, card: Card) => GameState;
  onRoundEnd?: (state: GameState) => GameState;
}
