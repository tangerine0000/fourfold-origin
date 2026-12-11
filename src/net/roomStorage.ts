export function parseRoomQueryParam(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = new URLSearchParams(window.location.search).get("room")?.trim().toUpperCase();
    return raw ? raw : null;
  } catch {
    return null;
  }
}

export function setUrlRoom(roomId: string | null): void {
  if (typeof window === "undefined") return;
  try {
    const url = new URL(window.location.href);
    const clean = roomId?.trim().toUpperCase();
    if (clean) {
      url.searchParams.set("room", clean);
    } else {
      url.searchParams.delete("room");
    }
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  } catch {
    // Ignore history restrictions in sandboxed iframes.
  }
}

export function buildInviteUrl(roomId: string): string {
  const clean = roomId.trim().toUpperCase();
  if (typeof window === "undefined") {
    return `?room=${encodeURIComponent(clean)}`;
  }
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("room", clean);
  return url.toString();
}

export function getStoredSessionToken(roomId: string): string | null {
  if (typeof window === "undefined") return null;
  const clean = roomId.trim().toUpperCase();
  if (!clean) return null;
  try {
    const sess = window.sessionStorage?.getItem(`tl_token_${clean}`);
    if (sess) return sess;
  } catch {
    // Ignore storage errors.
  }
  try {
    const loc = window.localStorage?.getItem(`tu_linh_token_${clean}`);
    if (loc) return loc;
  } catch {
    // Ignore storage errors.
  }
  return null;
}

export function saveStoredSessionToken(roomId: string, token: string): void {
  if (typeof window === "undefined") return;
  const clean = roomId.trim().toUpperCase();
  if (!clean || !token) return;
  try {
    window.sessionStorage?.setItem(`tl_token_${clean}`, token);
  } catch {
    // Ignore storage errors.
  }
  try {
    window.localStorage?.setItem(`tu_linh_token_${clean}`, token);
  } catch {
    // Ignore storage errors.
  }
}

export function clearStoredSessionToken(roomId: string): void {
  if (typeof window === "undefined") return;
  const clean = roomId.trim().toUpperCase();
  if (!clean) return;
  try {
    window.sessionStorage?.removeItem(`tl_token_${clean}`);
  } catch {
    // Ignore storage errors.
  }
  try {
    window.localStorage?.removeItem(`tu_linh_token_${clean}`);
  } catch {
    // Ignore storage errors.
  }
}
