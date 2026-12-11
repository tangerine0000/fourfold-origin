import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { WebSocketServer, type WebSocket } from "ws";
import { MAX_PLAYERS, MIN_PLAYERS } from "../src/engine";
import {
  PROTOCOL_VERSION,
  isValidRoomCode,
  parseClientMessage,
  type ServerConfigResponse,
  type ServerMessage,
} from "../src/protocol";
import type { LobbyRegistry } from "./registry";
import type { ClientSink, RoomActor } from "./room";

const MAX_WS_MESSAGE_BYTES = 16 * 1024;
const JOIN_HANDSHAKE_TIMEOUT_MS = 10_000;
const WS_PING_INTERVAL_MS = 20_000;
const WS_IDLE_TIMEOUT_MS = 45_000;
const RATE_LIMIT_BURST = 20;
const RATE_LIMIT_PER_SEC = 10;

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ico": "image/x-icon",
};

const COMPRESSIBLE_EXTS = new Set([".html", ".js", ".mjs", ".css", ".json", ".svg"]);

class TokenBucket {
  private tokens = RATE_LIMIT_BURST;
  private lastRefill = Date.now();

  allow(now = Date.now()): boolean {
    const elapsedSec = Math.max(0, (now - this.lastRefill) / 1000);
    this.tokens = Math.min(RATE_LIMIT_BURST, this.tokens + elapsedSec * RATE_LIMIT_PER_SEC);
    this.lastRefill = now;
    if (this.tokens >= 1) {
      this.tokens -= 1;
      return true;
    }
    return false;
  }
}

export interface AppServerOptions {
  readonly registry: LobbyRegistry;
  readonly distDir: string;
  readonly allowedOrigins?: readonly string[];
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const json = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(json);
}

function applyCorsHeaders(
  req: IncomingMessage,
  res: ServerResponse,
  registry: LobbyRegistry,
  allowedOrigins: readonly string[]
): void {
  const origin = req.headers.origin;
  if (!origin) return;
  if (registry.devEnv || allowedOrigins.length === 0) {
    res.setHeader("Access-Control-Allow-Origin", "*");
  } else if (allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function serveStaticFile(
  req: IncomingMessage,
  res: ServerResponse,
  distDir: string,
  pathname: string
): void {
  const cleanRel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const resolvedRoot = path.resolve(distDir);
  let targetPath = path.resolve(resolvedRoot, cleanRel);

  if (!targetPath.startsWith(resolvedRoot + path.sep) && targetPath !== resolvedRoot) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  if (!existsSync(targetPath) || statSync(targetPath).isDirectory()) {
    const fallbackIndex = path.join(resolvedRoot, "index.html");
    if (!existsSync(fallbackIndex)) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }
    targetPath = fallbackIndex;
  }

  const ext = path.extname(targetPath).toLowerCase();
  const contentType = MIME_TYPES[ext] ?? "application/octet-stream";
  const cacheControl =
    ext === ".html"
      ? "no-store, must-revalidate"
      : pathname.startsWith("/assets/") || pathname.startsWith("/fonts/")
        ? "public, max-age=31536000, immutable"
        : "public, max-age=3600";

  const raw = readFileSync(targetPath);
  const acceptEnc = String(req.headers["accept-encoding"] ?? "");
  const canGzip = COMPRESSIBLE_EXTS.has(ext) && acceptEnc.includes("gzip") && raw.length > 512;

  const headers: Record<string, string> = {
    "Content-Type": contentType,
    "Cache-Control": cacheControl,
  };
  const payload = canGzip ? gzipSync(raw) : raw;
  if (canGzip) {
    headers["Content-Encoding"] = "gzip";
    headers.Vary = "Accept-Encoding";
  }

  res.writeHead(200, headers);
  if (req.method === "HEAD") {
    res.end();
  } else {
    res.end(payload);
  }
}

function makeClientSink(ws: WebSocket): ClientSink {
  return {
    send(payload: string) {
      if (ws.readyState === ws.OPEN) {
        ws.send(payload);
      }
    },
    close(code?: number, reason?: string) {
      if (ws.readyState === ws.OPEN || ws.readyState === ws.CONNECTING) {
        ws.close(code, reason);
      }
    },
  };
}

function attachSocketToRoom(ws: WebSocket, room: RoomActor): void {
  const sink = makeClientSink(ws);
  const bucket = new TokenBucket();
  let joinedPlayerId: string | null = null;
  let joinedConnId: string | null = null;
  let lastActivityAt = Date.now();

  const joinTimer = setTimeout(() => {
    if (!joinedPlayerId) {
      ws.close(4008, "Join timeout");
    }
  }, JOIN_HANDSHAKE_TIMEOUT_MS);

  const keepaliveTimer = setInterval(() => {
    if (ws.readyState !== ws.OPEN) return;
    if (Date.now() - lastActivityAt > WS_IDLE_TIMEOUT_MS) {
      ws.terminate();
      return;
    }
    ws.ping();
  }, WS_PING_INTERVAL_MS);

  const cleanup = () => {
    clearTimeout(joinTimer);
    clearInterval(keepaliveTimer);
    if (joinedPlayerId) {
      room.disconnectClient(joinedPlayerId, joinedConnId ?? undefined);
      joinedPlayerId = null;
      joinedConnId = null;
    }
  };

  ws.on("pong", () => {
    lastActivityAt = Date.now();
  });

  ws.on("message", (data, isBinary) => {
    lastActivityAt = Date.now();
    if (isBinary) return;

    const raw = typeof data === "string" ? data : data.toString("utf8");
    const msg = parseClientMessage(raw);
    if (!msg) {
      if (joinedPlayerId) {
        const err: ServerMessage = {
          type: "ActionRejected",
          payload: { code: "INVALID_ACTION", message: "Thông điệp không hợp lệ." },
        };
        sink.send(JSON.stringify(err));
      } else {
        ws.close(4002, "Invalid initial message");
      }
      return;
    }

    if (!joinedPlayerId) {
      if (msg.type !== "JoinRoom") {
        ws.close(4002, "First message must be JoinRoom");
        return;
      }
      clearTimeout(joinTimer);
      try {
        const res = room.connectClient(
          msg.payload.playerName,
          msg.payload.avatarId,
          msg.payload.sessionToken,
          sink
        );
        if (!res.ok) {
          const rej: ServerMessage = {
            type: "ActionRejected",
            payload: { code: res.code, message: res.message },
          };
          sink.send(JSON.stringify(rej));
          ws.close(4003, res.code);
          return;
        }
        joinedPlayerId = res.playerId;
        joinedConnId = res.connId;
      } catch (err) {
        console.error("Error handling JoinRoom:", err);
        const rej: ServerMessage = {
          type: "ActionRejected",
          payload: {
            code: "INVALID_ACTION",
            message: "Không thể xử lý yêu cầu, vui lòng thử lại.",
          },
        };
        sink.send(JSON.stringify(rej));
        ws.close(1011, "Internal error");
      }
      return;
    }

    if (!bucket.allow()) {
      const rej: ServerMessage = {
        type: "ActionRejected",
        payload: { code: "RATE_LIMITED", message: "Thao tác quá nhanh, vui lòng chậm lại." },
      };
      sink.send(JSON.stringify(rej));
      return;
    }

    try {
      room.handleClientMessage(joinedPlayerId, msg);
    } catch (err) {
      console.error("Error handling client message:", err);
      const rej: ServerMessage = {
        type: "ActionRejected",
        payload: {
          code: "INVALID_ACTION",
          message: "Không thể xử lý yêu cầu, vui lòng thử lại.",
        },
      };
      sink.send(JSON.stringify(rej));
    }
  });

  ws.on("close", cleanup);
  ws.on("error", cleanup);
}

function safeDecode(raw: string): string | null {
  try {
    return decodeURIComponent(raw);
  } catch {
    return null;
  }
}

export function createAppServer(options: AppServerOptions): Server {
  const { registry, distDir, allowedOrigins = [] } = options;
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: MAX_WS_MESSAGE_BYTES,
  });

  const server = createServer((req, res) => {
    applyCorsHeaders(req, res, registry, allowedOrigins);
    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url ?? "/", "http://localhost");
    const pathname = url.pathname;

    if (req.method === "GET" && pathname === "/healthz") {
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("OK");
      return;
    }

    if (req.method === "GET" && pathname === "/api/config") {
      const payload: ServerConfigResponse = {
        devEnv: registry.devEnv,
        minPlayers: MIN_PLAYERS,
        maxPlayers: MAX_PLAYERS,
        protocolVersion: PROTOCOL_VERSION,
      };
      sendJson(res, 200, payload);
      return;
    }

    if (req.method === "GET" && pathname === "/api/metrics") {
      sendJson(res, 200, {
        activeRooms: registry.size(),
        maxRooms: registry.maxRooms,
        protocolVersion: PROTOCOL_VERSION,
      });
      return;
    }

    if (req.method === "POST" && pathname === "/api/rooms") {
      const room = registry.tryCreateRoom();
      if (!room) {
        sendJson(res, 503, { error: "Máy chủ đang đầy phòng, vui lòng thử lại sau." });
        return;
      }
      sendJson(res, 200, { roomId: room.roomId });
      return;
    }

    if (req.method === "GET" && pathname.startsWith("/api/rooms/")) {
      const rawCode = safeDecode(pathname.slice("/api/rooms/".length));
      if (rawCode === null) {
        sendJson(res, 400, { error: "Mã phòng không hợp lệ." });
        return;
      }
      const code = rawCode.trim().toUpperCase();
      if (!code) {
        sendJson(res, 400, { error: "Chưa nhập mã phòng." });
        return;
      }
      if (!isValidRoomCode(code)) {
        sendJson(res, 400, { error: "Mã phòng không hợp lệ." });
        return;
      }
      const room = registry.get(code);
      if (!room) {
        sendJson(res, 404, { error: `Không tìm thấy phòng "${code}".` });
        return;
      }
      sendJson(res, 200, room.getSummary());
      return;
    }

    if (req.method === "GET" || req.method === "HEAD") {
      serveStaticFile(req, res, distDir, pathname);
      return;
    }

    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method Not Allowed");
  });

  server.on("upgrade", (req, socket, head) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const pathname = url.pathname;
    if (pathname !== "/ws" && !pathname.startsWith("/ws/")) {
      socket.write("HTTP/1.1 404 Not Found\r\n\r\n");
      socket.destroy();
      return;
    }

    const createParam = url.searchParams.get("create");
    const isCreate = createParam === "1" || createParam === "true";

    let targetRoom: RoomActor | null = null;
    let missingCode: string | null = null;

    if (isCreate && pathname === "/ws") {
      targetRoom = registry.tryCreateRoom();
      if (!targetRoom) {
        socket.write("HTTP/1.1 503 Service Unavailable\r\n\r\n");
        socket.destroy();
        return;
      }
    } else {
      const rawCode = pathname.startsWith("/ws/")
        ? safeDecode(pathname.slice("/ws/".length))
        : url.searchParams.get("room") ?? "";
      const code = rawCode === null ? "" : rawCode.trim().toUpperCase();
      if (!code || !isValidRoomCode(code)) {
        socket.write("HTTP/1.1 400 Bad Request\r\n\r\n");
        socket.destroy();
        return;
      }
      targetRoom = registry.get(code) ?? null;
      if (!targetRoom) {
        missingCode = code;
      }
    }

    wss.handleUpgrade(req, socket, head, (ws) => {
      if (!targetRoom) {
        const rej: ServerMessage = {
          type: "ActionRejected",
          payload: {
            code: "ROOM_NOT_FOUND",
            message: `Không tìm thấy phòng "${missingCode ?? ""}".`,
          },
        };
        ws.send(JSON.stringify(rej));
        ws.close(4404, "Room not found");
        return;
      }
      attachSocketToRoom(ws, targetRoom);
    });
  });

  server.on("close", () => {
    wss.close();
  });

  return server;
}
