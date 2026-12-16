import type { Vfx2DSpawnContext } from "tabletop-ui/vfx2d";
import type { Suit } from "../engine/types";
import type { CustomOverlayState } from "./customOverlays";

export type VFXEffectKind = "skip" | "reverse" | "draw2" | "wild" | "wild4" | "draw_prompt";

export type VFXPoint = [number, number];

export interface VFXPalette {
  readonly suit: string;
  readonly glow: string;
  readonly gold: string;
  readonly paper: string;
  readonly allSuits: readonly string[];
}

export interface VFXTriggerPayload {
  readonly kind: VFXEffectKind;
  readonly suit: Suit | null;
  readonly origin?: VFXPoint;
  readonly target?: VFXPoint;
  readonly label?: string;
}

export interface VFXSpawnContext extends Vfx2DSpawnContext {
  readonly custom: CustomOverlayState;
}

export interface IVFXEffect {
  readonly kind: VFXEffectKind;
  readonly durationMs: number;
  spawn(ctx: VFXSpawnContext, payload: VFXTriggerPayload, palette: VFXPalette): void;
}
