import {
  createEmptyVfx2DState,
  createSpawnBurst,
  renderVfx2DFrame,
  type Vfx2DState,
} from "tabletop-ui/vfx2d";
import type { Suit } from "../engine/types";
import {
  createEmptyCustomOverlayState,
  renderCustomOverlays,
  type CustomOverlayState,
} from "./customOverlays";
import type {
  IVFXEffect,
  VFXEffectKind,
  VFXPalette,
  VFXSpawnContext,
  VFXTriggerPayload,
} from "./types";

function readCssToken(name: string): string {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return "currentColor";
  }
  const value = window.getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || "currentColor";
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export const DEFAULT_VFX_TIME_SCALE = 0.5;

export class VFXManager {
  private readonly effects = new Map<VFXEffectKind, IVFXEffect>();
  private readonly state: Vfx2DState = createEmptyVfx2DState();
  private readonly custom: CustomOverlayState = createEmptyCustomOverlayState();
  private readonly timers = new Set<number>();
  private readonly timeScale: number;
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private rafId: number | null = null;
  private lastTimestamp = 0;

  constructor(timeScale = DEFAULT_VFX_TIME_SCALE) {
    this.timeScale = Math.max(0.1, timeScale);
  }

  register(effect: IVFXEffect): void {
    this.effects.set(effect.kind, effect);
  }

  attachCanvas(canvas: HTMLCanvasElement | null): void {
    if (canvas === null) {
      this.clear();
      this.canvas = null;
      this.ctx = null;
      return;
    }
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.syncCanvasSize();
  }

  syncCanvasSize(): void {
    if (!this.canvas || typeof window === "undefined") return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.floor(this.canvas.clientWidth));
    const height = Math.max(1, Math.floor(this.canvas.clientHeight));
    const targetW = Math.floor(width * dpr);
    const targetH = Math.floor(height * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  resolvePalette(suit: Suit | null): VFXPalette {
    const suitKey = suit ?? "wild";
    return {
      suit: readCssToken(`--suit-${suitKey}`),
      glow: readCssToken(`--suit-${suitKey}-glow`),
      gold: readCssToken("--gold"),
      paper: readCssToken("--paper"),
      allSuits: [
        readCssToken("--suit-long"),
        readCssToken("--suit-phung"),
        readCssToken("--suit-lan"),
        readCssToken("--suit-quy"),
      ],
    };
  }

  trigger(payload: VFXTriggerPayload): void {
    if (prefersReducedMotion()) return;
    const effect = this.effects.get(payload.kind);
    if (!effect || !this.canvas || !this.ctx) return;

    this.syncCanvasSize();
    const w = Math.max(1, this.canvas.clientWidth);
    const h = Math.max(1, this.canvas.clientHeight);
    const scale = Math.min(1.25, Math.max(0.75, Math.min(w, h) / 420));

    const spawnCtx: VFXSpawnContext = {
      w,
      h,
      scale,
      state: this.state,
      custom: this.custom,
      toPx: ([px, py]) => [px * w, py * h],
      spawnBurst: createSpawnBurst(this.state, scale),
      schedule: (delayMs, fn) => {
        if (typeof window === "undefined") return;
        const scaledDelayMs = Math.round(delayMs / this.timeScale);
        const id = window.setTimeout(() => {
          this.timers.delete(id);
          if (!this.canvas || !this.ctx) return;
          fn();
          this.ensureLoop();
        }, scaledDelayMs);
        this.timers.add(id);
      },
    };

    effect.spawn(spawnCtx, payload, this.resolvePalette(payload.suit));
    this.ensureLoop();
  }

  private ensureLoop(): void {
    if (this.rafId !== null || typeof window === "undefined") return;
    this.lastTimestamp = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimestamp) / 1000));
      const scaledDt = dt * this.timeScale;
      this.lastTimestamp = now;

      if (!this.canvas || !this.ctx) {
        this.rafId = null;
        return;
      }

      const activeBase = renderVfx2DFrame(
        this.ctx,
        this.state,
        scaledDt,
        this.canvas.clientWidth,
        this.canvas.clientHeight
      );
      const activeCustom = renderCustomOverlays(this.ctx, this.custom, scaledDt);

      if (activeBase || activeCustom) {
        this.rafId = window.requestAnimationFrame(step);
      } else {
        this.rafId = null;
      }
    };

    this.rafId = window.requestAnimationFrame(step);
  }

  clear(): void {
    if (this.rafId !== null && typeof window !== "undefined") {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (typeof window !== "undefined") {
      for (const id of this.timers) {
        window.clearTimeout(id);
      }
    }
    this.timers.clear();
    this.state.particles.length = 0;
    this.state.rings.length = 0;
    this.state.bolts.length = 0;
    this.state.beams.length = 0;
    this.state.pillars.length = 0;
    this.custom.seals.length = 0;
    this.custom.spirits.length = 0;
    this.custom.formations.length = 0;
    this.custom.compasses.length = 0;
    this.custom.talismans.length = 0;
    if (this.canvas && this.ctx) {
      this.ctx.clearRect(0, 0, this.canvas.clientWidth, this.canvas.clientHeight);
    }
  }

  dispose(): void {
    this.clear();
    this.canvas = null;
    this.ctx = null;
  }
}
