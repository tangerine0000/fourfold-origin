import { AVATARS } from "tabletop-ui/assets";

export interface PlayerProfile {
  readonly name: string;
  readonly avatarId: string;
}

export const DEFAULT_PLAYER_NAME = "Bạn";
export const DEFAULT_PLAYER_AVATAR = "dragon";
export const MAX_PLAYER_NAME_LENGTH = 18;

export const QUICK_AVATAR_IDS: readonly string[] = [
  "dragon",
  "rooster",
  "tiger",
  "turtle",
  "rabbit",
  "koi",
];

const STORAGE_NAME_KEY = "tu_linh_player_name";
const STORAGE_AVATAR_KEY = "tu_linh_player_avatar";

function isValidAvatarId(id: string | null | undefined): id is string {
  return Boolean(id && AVATARS.some((av) => av.id === id));
}

export function loadStoredProfile(): PlayerProfile {
  if (typeof window === "undefined") {
    return { name: DEFAULT_PLAYER_NAME, avatarId: DEFAULT_PLAYER_AVATAR };
  }
  try {
    const rawName = window.localStorage?.getItem(STORAGE_NAME_KEY);
    const rawAvatar = window.localStorage?.getItem(STORAGE_AVATAR_KEY)?.trim();
    const cleanedName = rawName ? rawName.trim().slice(0, MAX_PLAYER_NAME_LENGTH) : "";
    return {
      name: cleanedName || DEFAULT_PLAYER_NAME,
      avatarId: isValidAvatarId(rawAvatar) ? rawAvatar : DEFAULT_PLAYER_AVATAR,
    };
  } catch {
    return { name: DEFAULT_PLAYER_NAME, avatarId: DEFAULT_PLAYER_AVATAR };
  }
}

export function saveStoredProfile(profile: PlayerProfile): void {
  if (typeof window === "undefined") return;
  try {
    const trimmed = profile.name.trim().slice(0, MAX_PLAYER_NAME_LENGTH);
    window.localStorage?.setItem(STORAGE_NAME_KEY, trimmed || DEFAULT_PLAYER_NAME);
    const avatarId = isValidAvatarId(profile.avatarId) ? profile.avatarId : DEFAULT_PLAYER_AVATAR;
    window.localStorage?.setItem(STORAGE_AVATAR_KEY, avatarId);
  } catch {
    // Ignore storage errors in private browsing modes.
  }
}
