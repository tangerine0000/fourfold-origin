import { randomInt } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  ROOM_CODE_ALPHABET,
  ROOM_CODE_LEN,
  isValidRoomCode,
} from "../src/protocol";
import { RealClock, type Clock } from "./clock";
import { RoomActor } from "./room";

export const DEFAULT_MAX_ACTIVE_ROOMS = 256;

export interface ServerEnvConfig {
  readonly port: number;
  readonly host: string;
  readonly devEnv: boolean;
  readonly maxActiveRooms: number;
  readonly webDistDir: string;
  readonly allowedOrigins: readonly string[];
}

function readDotEnvFile(cwd = process.cwd()): Record<string, string> {
  const envPath = path.join(cwd, ".env");
  if (!existsSync(envPath)) return {};
  try {
    const raw = readFileSync(envPath, "utf8");
    const out: Record<string, string> = {};
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      out[key] = val;
    }
    return out;
  } catch {
    return {};
  }
}

export function loadServerEnv(cwd = process.cwd()): ServerEnvConfig {
  const fileVars = readDotEnvFile(cwd);
  const pick = (key: string): string | undefined => process.env[key] ?? fileVars[key];

  const rawPort = Number.parseInt(pick("PORT") ?? "8080", 10);
  const port = Number.isFinite(rawPort) && rawPort >= 0 ? rawPort : 8080;
  const host = pick("HOST")?.trim() || "0.0.0.0";
  const devFlag = (pick("DEV_ENV") ?? "").trim().toLowerCase();
  const devEnv = devFlag === "1" || devFlag === "true" || devFlag === "yes";

  const rawMax = Number.parseInt(pick("MAX_ACTIVE_ROOMS") ?? "", 10);
  const maxActiveRooms =
    Number.isFinite(rawMax) && rawMax > 0 ? rawMax : DEFAULT_MAX_ACTIVE_ROOMS;

  const webDistDir = path.resolve(cwd, pick("WEB_DIST_DIR")?.trim() || "dist");
  const allowedOrigins = (pick("ALLOWED_ORIGINS") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return { port, host, devEnv, maxActiveRooms, webDistDir, allowedOrigins };
}

function generateRoomCode(): string {
  let code = "";
  for (let i = 0; i < ROOM_CODE_LEN; i += 1) {
    code += ROOM_CODE_ALPHABET[randomInt(0, ROOM_CODE_ALPHABET.length)] ?? "A";
  }
  return code;
}

export interface LobbyRegistryOptions {
  readonly devEnv?: boolean;
  readonly maxRooms?: number;
  readonly clock?: Clock;
}

export class LobbyRegistry {
  readonly devEnv: boolean;
  readonly maxRooms: number;
  private readonly clock: Clock;
  private readonly rooms = new Map<string, RoomActor>();

  constructor(options: LobbyRegistryOptions = {}) {
    this.devEnv = options.devEnv ?? false;
    this.maxRooms = Math.max(1, options.maxRooms ?? DEFAULT_MAX_ACTIVE_ROOMS);
    this.clock = options.clock ?? new RealClock();
  }

  size(): number {
    return this.rooms.size;
  }

  has(code: string): boolean {
    return this.rooms.has(code);
  }

  get(code: string): RoomActor | undefined {
    return this.rooms.get(code);
  }

  tryCreateRoom(): RoomActor | null {
    if (this.rooms.size >= this.maxRooms) {
      return null;
    }
    for (let attempt = 0; attempt < 64; attempt += 1) {
      const code = generateRoomCode();
      if (!this.rooms.has(code) && isValidRoomCode(code)) {
        const actor = new RoomActor({
          roomId: code,
          clock: this.clock,
          devEnv: this.devEnv,
          onEmptyExpire: (id, target) => this.removeIfSame(id, target),
        });
        this.rooms.set(code, actor);
        return actor;
      }
    }
    return null;
  }

  removeIfSame(code: string, actor: RoomActor): boolean {
    const existing = this.rooms.get(code);
    if (existing !== actor) return false;
    this.rooms.delete(code);
    actor.destroy();
    return true;
  }

  shutdownAll(): void {
    for (const actor of this.rooms.values()) {
      actor.destroy();
    }
    this.rooms.clear();
  }
}
