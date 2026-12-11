import type { PlayerConfig } from "./types";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;
export const DEFAULT_PLAYER_COUNT = 4;

export const PLAYER_ROSTER: readonly PlayerConfig[] = [
  { id: "human", name: "Bạn", isBot: false, avatarId: "dragon" },
  { id: "bot-phung", name: "Hỏa Phụng", isBot: true, avatarId: "rooster" },
  { id: "bot-lan", name: "Ngọc Lân", isBot: true, avatarId: "tiger" },
  { id: "bot-quy", name: "Huyền Quy", isBot: true, avatarId: "turtle" },
  { id: "bot-tho", name: "Ngọc Thố", isBot: true, avatarId: "rabbit" },
  { id: "bot-ly", name: "Kim Lý", isBot: true, avatarId: "koi" },
];

export const DEFAULT_PLAYERS: readonly PlayerConfig[] = PLAYER_ROSTER.slice(
  0,
  DEFAULT_PLAYER_COUNT
);

export interface HumanProfileOptions {
  readonly name?: string;
  readonly avatarId?: string;
}

export const FALLBACK_BOT_AVATARS: readonly string[] = [
  "dragon",
  "buffalo",
  "cat",
  "frog",
  "shiba",
  "duck",
];

export function createPlayersForCount(
  count: number,
  humanProfile?: HumanProfileOptions
): readonly PlayerConfig[] {
  const clamped = Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, Math.round(count)));
  const sliced = PLAYER_ROSTER.slice(0, clamped);
  const humanDefault = sliced[0];
  if (!humanDefault) return sliced;

  const trimmedName = humanProfile?.name?.trim().slice(0, 18);
  const humanName = trimmedName && trimmedName.length > 0 ? trimmedName : humanDefault.name;
  const trimmedAvatar = humanProfile?.avatarId?.trim();
  const humanAvatar =
    trimmedAvatar && trimmedAvatar.length > 0 ? trimmedAvatar : humanDefault.avatarId;

  const usedAvatars = new Set<string>([humanAvatar]);
  return sliced.map((seat, idx) => {
    if (idx === 0) {
      return { ...seat, name: humanName, avatarId: humanAvatar };
    }
    let nextAvatar = seat.avatarId;
    if (usedAvatars.has(nextAvatar)) {
      const replacement = FALLBACK_BOT_AVATARS.find((id) => !usedAvatars.has(id));
      if (replacement) nextAvatar = replacement;
    }
    usedAvatars.add(nextAvatar);
    return nextAvatar === seat.avatarId ? seat : { ...seat, avatarId: nextAvatar };
  });
}
