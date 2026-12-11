export const STACKING_STORAGE_KEY = "tu_linh_stacking_enabled";
export const DEFAULT_STACKING_ENABLED = true;

export function loadStoredStacking(): boolean {
  if (typeof window === "undefined") {
    return DEFAULT_STACKING_ENABLED;
  }
  try {
    const raw = window.localStorage?.getItem(STACKING_STORAGE_KEY)?.trim().toLowerCase();
    if (raw === "false" || raw === "0") return false;
    if (raw === "true" || raw === "1") return true;
  } catch {
    // Ignore storage access errors in restricted browsing modes.
  }
  return DEFAULT_STACKING_ENABLED;
}

export function saveStoredStacking(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage?.setItem(STACKING_STORAGE_KEY, String(enabled));
  } catch {
    // Ignore storage quota/privacy mode failures.
  }
}
