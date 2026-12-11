import type { AddressInfo } from "node:net";
import { WebSocket } from "ws";
import type { ClientMessage, PublicRoomView, ServerMessage } from "../../src/protocol";
import { ManualClock } from "../clock";
import { createAppServer } from "../httpServer";
import { LobbyRegistry } from "../registry";

export interface TestHarness {
  readonly baseUrl: string;
  readonly wsBaseUrl: string;
  readonly clock: ManualClock;
  readonly registry: LobbyRegistry;
  close(): Promise<void>;
}

export async function createTestHarness(devEnv = false): Promise<TestHarness> {
  const clock = new ManualClock(1_000);
  const registry = new LobbyRegistry({ devEnv, clock });
  const server = createAppServer({ registry, distDir: "dist" });

  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve());
  });

  const addr = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  const wsBaseUrl = `ws://127.0.0.1:${addr.port}`;

  return {
    baseUrl,
    wsBaseUrl,
    clock,
    registry,
    async close() {
      registry.shutdownAll();
      await new Promise<void>((resolve) => server.close(() => resolve()));
    },
  };
}

export class TestWsClient {
  readonly ws: WebSocket;
  private readonly queue: ServerMessage[] = [];
  private readonly waiters: Array<(msg: ServerMessage) => void> = [];
  private closed = false;

  constructor(url: string) {
    this.ws = new WebSocket(url);
    this.ws.on("message", (raw) => {
      const parsed = JSON.parse(raw.toString("utf8")) as ServerMessage;
      const waiter = this.waiters.shift();
      if (waiter) {
        waiter(parsed);
      } else {
        this.queue.push(parsed);
      }
    });
    this.ws.on("close", () => {
      this.closed = true;
    });
  }

  async waitOpen(): Promise<void> {
    if (this.ws.readyState === WebSocket.OPEN) return;
    await new Promise<void>((resolve, reject) => {
      this.ws.once("open", () => resolve());
      this.ws.once("error", (err) => reject(err));
    });
  }

  send(msg: ClientMessage): void {
    this.ws.send(JSON.stringify(msg));
  }

  async nextMessage(timeoutMs = 2_000): Promise<ServerMessage> {
    const existing = this.queue.shift();
    if (existing) return existing;
    return await new Promise<ServerMessage>((resolve, reject) => {
      const timer = setTimeout(() => {
        const idx = this.waiters.indexOf(onMsg);
        if (idx >= 0) this.waiters.splice(idx, 1);
        reject(new Error("Timed out waiting for ServerMessage"));
      }, timeoutMs);

      const onMsg = (msg: ServerMessage) => {
        clearTimeout(timer);
        resolve(msg);
      };
      this.waiters.push(onMsg);
    });
  }

  async nextSyncView(): Promise<PublicRoomView> {
    for (let i = 0; i < 12; i += 1) {
      const msg = await this.nextMessage();
      if (msg.type === "SyncView") {
        return msg.payload.view;
      }
    }
    throw new Error("Did not receive SyncView");
  }

  async waitForView(predicate: (view: PublicRoomView) => boolean): Promise<PublicRoomView> {
    for (let i = 0; i < 16; i += 1) {
      const view = await this.nextSyncView();
      if (predicate(view)) return view;
    }
    throw new Error("Timed out waiting for matching SyncView");
  }

  async close(): Promise<void> {
    if (this.closed) return;
    await new Promise<void>((resolve) => {
      this.ws.once("close", () => resolve());
      this.ws.close();
    });
  }
}

export async function connectAndJoin(
  url: string,
  playerName: string,
  avatarId = "dragon",
  sessionToken: string | null = null
): Promise<{
  readonly client: TestWsClient;
  readonly joined: Extract<ServerMessage, { type: "RoomJoined" }>["payload"];
  readonly view: PublicRoomView;
}> {
  const client = new TestWsClient(url);
  await client.waitOpen();
  client.send({
    type: "JoinRoom",
    payload: { playerName, avatarId, sessionToken },
  });
  const first = await client.nextMessage();
  if (first.type !== "RoomJoined") {
    throw new Error(`Expected RoomJoined, got ${JSON.stringify(first)}`);
  }
  const view = await client.nextSyncView();
  return { client, joined: first.payload, view };
}
