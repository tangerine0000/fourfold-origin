export type HapticEvent = "tap" | "draw2" | "wild4";

export const HAPTIC_PATTERNS: Record<HapticEvent, readonly number[]> = {
  tap: [15],
  draw2: [30, 40, 30],
  wild4: [50, 30, 50, 30, 80],
};

const STORAGE_KEY = "tu_linh_haptics_enabled";

let enabledCache: boolean | null = null;

function readStoredPreference(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage?.getItem(STORAGE_KEY)?.trim();
    if (raw === "0" || raw === "false") return false;
    return true;
  } catch {
    return true;
  }
}

export function isHapticsEnabled(): boolean {
  if (enabledCache === null) {
    enabledCache = readStoredPreference();
  }
  return enabledCache;
}

export function setHapticsEnabled(next: boolean): void {
  enabledCache = next;
  if (typeof window === "undefined") return;
  try {
    window.localStorage?.setItem(STORAGE_KEY, next ? "1" : "0");
  } catch {
    // Ignore storage quota/privacy mode failures.
  }
}

export function triggerHaptic(event: HapticEvent): boolean {
  if (!isHapticsEnabled()) return false;
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
    return false;
  }
  try {
    return navigator.vibrate([...HAPTIC_PATTERNS[event]]);
  } catch {
    return false;
  }
}
