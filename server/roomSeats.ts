import { PLAYER_ROSTER, type GameState, type PlayerConfig } from "../src/engine";
import type { PublicSeatView } from "../src/protocol";

export interface InternalSeat {
  readonly id: string;
  name: string;
  avatarId: string;
  readonly isBot: boolean;
  isConnected: boolean;
  autoBot: boolean;
}

export const MAX_NAME_LENGTH = 18;
export const DEFAULT_GUEST_NAME = "Khách";
export const DEFAULT_AVATAR_ID = "dragon";

const BOT_FALLBACK_POOL: readonly { readonly name: string; readonly avatarId: string }[] = [
  ...PLAYER_ROSTER.slice(1).map((p) => ({ name: p.name, avatarId: p.avatarId })),
  { name: "Bạch Hổ", avatarId: "tiger" },
  { name: "Thanh Long", avatarId: "dragon" },
  { name: "Huyền Ngưu", avatarId: "buffalo" },
  { name: "Miêu Tiên", avatarId: "cat" },
  { name: "Lục Thiềm", avatarId: "frog" },
  { name: "Thần Khuyển", avatarId: "shiba" },
];

const VALID_AVATAR_IDS: ReadonlySet<string> = new Set([
  "cub",
  "xichlo",
  "vespa",
  "bus",
  "xelam",
  "taxi",
  "bicycle",
  "bagac",
  "metro",
  "waterbus",
  "train",
  "motorboat",
  "shiba",
  "cat",
  "buffalo",
  "rooster",
  "dragon",
  "capybara",
  "tiger",
  "frog",
  "turtle",
  "koi",
  "duck",
  "rabbit",
  "phin",
  "banhmi",
  "nonla",
  "lotus",
  "pho",
  "comtam",
  "goicuon",
  "trasua",
  "coconut",
  "lantern",
  "aodai",
  "banhchung",
]);

const AVATAR_POOL: readonly string[] = [
  "dragon",
  "rooster",
  "tiger",
  "turtle",
  "rabbit",
  "koi",
  "buffalo",
  "cat",
  "frog",
  "shiba",
  "duck",
  "capybara",
];

export function sanitizePlayerName(raw: string): string {
  const cleaned = raw.trim().slice(0, MAX_NAME_LENGTH);
  return cleaned.length > 0 ? cleaned : DEFAULT_GUEST_NAME;
}

export function sanitizeAvatarId(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw.trim().slice(0, 32);
  return VALID_AVATAR_IDS.has(cleaned) ? cleaned : undefined;
}

export function pickInitialAvatar(
  preferred: string | undefined,
  seats: readonly InternalSeat[]
): string {
  const clean = sanitizeAvatarId(preferred);
  if (clean) return clean;
  const used = new Set(seats.map((s) => s.avatarId));
  return AVATAR_POOL.find((id) => !used.has(id)) ?? DEFAULT_AVATAR_ID;
}

export function createBotSeat(
  seats: readonly InternalSeat[],
  sequence: number
): InternalSeat {
  const usedNames = new Set(seats.map((s) => s.name));
  const usedAvatars = new Set(seats.map((s) => s.avatarId));

  const template =
    BOT_FALLBACK_POOL.find((entry) => !usedNames.has(entry.name)) ??
    BOT_FALLBACK_POOL[sequence % BOT_FALLBACK_POOL.length] ??
    { name: `Máy ${sequence}`, avatarId: "rooster" };

  let name = template.name;
  if (usedNames.has(name)) {
    name = `${template.name} ${sequence}`;
  }

  let avatarId = template.avatarId;
  if (usedAvatars.has(avatarId)) {
    avatarId = AVATAR_POOL.find((id) => !usedAvatars.has(id)) ?? template.avatarId;
  }

  return {
    id: `bot-${sequence}`,
    name,
    avatarId,
    isBot: true,
    isConnected: true,
    autoBot: false,
  };
}

export function toEnginePlayerConfigs(
  seats: readonly InternalSeat[]
): readonly PlayerConfig[] {
  return seats.map((seat) => ({
    id: seat.id,
    name: seat.name,
    isBot: seat.isBot,
    avatarId: seat.avatarId,
  }));
}

export function buildPublicSeats(
  seats: readonly InternalSeat[],
  readyPlayers: ReadonlySet<string>,
  gameState: GameState | null
): readonly PublicSeatView[] {
  return seats.map((seat, seatIndex) => {
    const enginePlayer = gameState?.players.find((p) => p.id === seat.id);
    return {
      id: seat.id,
      name: seat.name,
      avatarId: seat.avatarId,
      seatIndex,
      isBot: seat.isBot,
      isConnected: seat.isBot ? true : seat.isConnected,
      ready: seat.isBot ? true : readyPlayers.has(seat.id),
      handCount: enginePlayer?.hand.length ?? 0,
      calledDoKiep: enginePlayer?.calledDoKiep ?? false,
    };
  });
}

export function findNextConnectedHumanId(
  seats: readonly InternalSeat[],
  excludeId?: string
): string | null {
  for (const seat of seats) {
    if (!seat.isBot && seat.isConnected && seat.id !== excludeId) {
      return seat.id;
    }
  }
  return null;
}

export function countConnectedHumans(seats: readonly InternalSeat[]): number {
  let count = 0;
  for (const seat of seats) {
    if (!seat.isBot && seat.isConnected) {
      count += 1;
    }
  }
  return count;
}
