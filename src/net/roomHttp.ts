import { MIN_PLAYERS } from "../engine";
import type { RoomSummary, ServerConfigResponse } from "../protocol";

export interface LoadedServerConfig {
  readonly serverAvailable: boolean;
  readonly devEnv: boolean;
  readonly minPlayers: number;
}

export async function fetchServerConfig(): Promise<LoadedServerConfig> {
  try {
    const res = await fetch("/api/config");
    if (!res.ok) {
      return { serverAvailable: false, devEnv: false, minPlayers: MIN_PLAYERS };
    }
    const cfg = (await res.json()) as Partial<ServerConfigResponse>;
    return {
      serverAvailable: true,
      devEnv: Boolean(cfg.devEnv),
      minPlayers: typeof cfg.minPlayers === "number" ? cfg.minPlayers : MIN_PLAYERS,
    };
  } catch {
    return { serverAvailable: false, devEnv: false, minPlayers: MIN_PLAYERS };
  }
}

export type FetchSummaryResult =
  | { readonly ok: true; readonly summary: RoomSummary }
  | { readonly ok: false; readonly status: number; readonly error: string };

export async function fetchRoomSummary(cleanCode: string): Promise<FetchSummaryResult> {
  try {
    const res = await fetch(`/api/rooms/${encodeURIComponent(cleanCode)}`);
    if (!res.ok) {
      let message = `Không tìm thấy phòng "${cleanCode}".`;
      try {
        const body = (await res.json()) as { error?: string };
        if (body.error) message = body.error;
      } catch {
        // Keep fallback error.
      }
      return { ok: false, status: res.status, error: message };
    }
    const summary = (await res.json()) as RoomSummary;
    return { ok: true, summary };
  } catch {
    return {
      ok: false,
      status: 0,
      error: "Không thể kết nối máy chủ phòng chơi.",
    };
  }
}

export function buildRoomWsUrl(roomCode: string, isCreate: boolean): string {
  const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
  const host = window.location.host;
  return isCreate && !roomCode
    ? `${proto}//${host}/ws?create=1`
    : `${proto}//${host}/ws?room=${encodeURIComponent(roomCode)}`;
}
