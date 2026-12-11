export type TimerHandle = { readonly __brand: "TimerHandle"; readonly id: number };

export interface Clock {
  now(): number;
  setTimeout(callback: () => void, delayMs: number): TimerHandle;
  clearTimeout(handle: TimerHandle): void;
}

export class RealClock implements Clock {
  private nextId = 1;
  private readonly timers = new Map<number, ReturnType<typeof globalThis.setTimeout>>();

  now(): number {
    return Date.now();
  }

  setTimeout(callback: () => void, delayMs: number): TimerHandle {
    const id = this.nextId;
    this.nextId += 1;
    const raw = globalThis.setTimeout(() => {
      this.timers.delete(id);
      callback();
    }, Math.max(0, delayMs));
    this.timers.set(id, raw);
    return { __brand: "TimerHandle", id };
  }

  clearTimeout(handle: TimerHandle): void {
    const raw = this.timers.get(handle.id);
    if (raw !== undefined) {
      globalThis.clearTimeout(raw);
      this.timers.delete(handle.id);
    }
  }
}

interface ScheduledTask {
  readonly id: number;
  readonly runAt: number;
  readonly callback: () => void;
}

export class ManualClock implements Clock {
  private currentMs: number;
  private nextId = 1;
  private readonly queue: ScheduledTask[] = [];

  constructor(initialMs = 0) {
    this.currentMs = initialMs;
  }

  now(): number {
    return this.currentMs;
  }

  setTimeout(callback: () => void, delayMs: number): TimerHandle {
    const id = this.nextId;
    this.nextId += 1;
    const runAt = this.currentMs + Math.max(0, delayMs);
    this.queue.push({ id, runAt, callback });
    this.queue.sort((a, b) => (a.runAt !== b.runAt ? a.runAt - b.runAt : a.id - b.id));
    return { __brand: "TimerHandle", id };
  }

  clearTimeout(handle: TimerHandle): void {
    const idx = this.queue.findIndex((task) => task.id === handle.id);
    if (idx >= 0) {
      this.queue.splice(idx, 1);
    }
  }

  advance(deltaMs: number): void {
    const target = this.currentMs + Math.max(0, deltaMs);
    while (this.queue.length > 0) {
      const next = this.queue[0];
      if (!next || next.runAt > target) {
        break;
      }
      this.queue.shift();
      this.currentMs = next.runAt;
      next.callback();
    }
    this.currentMs = target;
  }

  pendingCount(): number {
    return this.queue.length;
  }
}
