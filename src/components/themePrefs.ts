import { getTheme, setTheme, type ThemeId } from "tabletop-ui";

export const THEME_STORAGE_KEY = "tu_linh_theme";

function isSupportedTheme(value: string | null | undefined): value is ThemeId {
  return value === "saigon" || value === "jade-imperial";
}

export function loadStoredTheme(): ThemeId {
  if (typeof window === "undefined") {
    return getTheme();
  }
  try {
    const raw = window.localStorage?.getItem(THEME_STORAGE_KEY)?.trim();
    if (isSupportedTheme(raw)) {
      return raw;
    }
  } catch {
    // Ignore storage access errors in restricted browsing modes.
  }
  return getTheme();
}

export function applyAndSaveTheme(theme: ThemeId): void {
  setTheme(theme);
  if (typeof window === "undefined") return;
  try {
    window.localStorage?.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota/privacy mode failures.
  }
}
