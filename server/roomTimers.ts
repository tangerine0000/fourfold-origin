import type { Clock, TimerHandle } from "./clock";

export const EMPTY_ROOM_TIMEOUT_MS = 60_000;
export const DISCONNECT_GRACE_MS = 30_000;
export const TURN_TIMEOUT_MS = 45_000;

export class RoomTimerManager {
  private readonly clock: Clock;
  private readonly graceTimers = new Map<string, TimerHandle>();
  private botTimer: TimerHandle | null = null;
  private turnTimer: TimerHandle | null = null;
  private turnDeadlineAt: number | null = null;
  private emptyTimer: TimerHandle | null = null;

  constructor(clock: Clock) {
    this.clock = clock;
  }

  getTurnSecondsLeft(): number | null {
    if (this.turnDeadlineAt === null) return null;
    return Math.max(0, Math.ceil((this.turnDeadlineAt - this.clock.now()) / 1000));
  }

  hasActiveStepTimer(): boolean {
    return this.botTimer !== null || this.turnTimer !== null;
  }

  scheduleBot(delayMs: number, callback: () => void): void {
    this.clearStepTimers();
    this.botTimer = this.clock.setTimeout(() => {
      this.botTimer = null;
      callback();
    }, delayMs);
  }

  scheduleTurnTimeout(callback: () => void): void {
    this.clearStepTimers();
    this.turnDeadlineAt = this.clock.now() + TURN_TIMEOUT_MS;
    this.turnTimer = this.clock.setTimeout(() => {
      this.turnTimer = null;
      this.turnDeadlineAt = null;
      callback();
    }, TURN_TIMEOUT_MS);
  }

  clearStepTimers(): void {
    if (this.botTimer) {
      this.clock.clearTimeout(this.botTimer);
      this.botTimer = null;
    }
    if (this.turnTimer) {
      this.clock.clearTimeout(this.turnTimer);
      this.turnTimer = null;
    }
    this.turnDeadlineAt = null;
  }

  scheduleGrace(playerId: string, callback: () => void): void {
    this.clearGrace(playerId);
    const handle = this.clock.setTimeout(() => {
      this.graceTimers.delete(playerId);
      callback();
    }, DISCONNECT_GRACE_MS);
    this.graceTimers.set(playerId, handle);
  }

  clearGrace(playerId: string): void {
    const existing = this.graceTimers.get(playerId);
    if (existing) {
      this.clock.clearTimeout(existing);
      this.graceTimers.delete(playerId);
    }
  }

  scheduleEmpty(callback: () => void): void {
    this.clearEmpty();
    this.emptyTimer = this.clock.setTimeout(() => {
      this.emptyTimer = null;
      callback();
    }, EMPTY_ROOM_TIMEOUT_MS);
  }

  clearEmpty(): void {
    if (this.emptyTimer) {
      this.clock.clearTimeout(this.emptyTimer);
      this.emptyTimer = null;
    }
  }

  clearAll(): void {
    this.clearStepTimers();
    this.clearEmpty();
    for (const timer of this.graceTimers.values()) {
      this.clock.clearTimeout(timer);
    }
    this.graceTimers.clear();
  }
}
