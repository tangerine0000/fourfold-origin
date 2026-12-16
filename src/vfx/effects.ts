import { VFXManager } from "./VFXManager";
import type { IVFXEffect } from "./types";

/**
 * Cấm Lượt (Skip): Ấn Phong Bế bát giác + 2 nhát chém chữ X đổi màu hoàn toàn theo hệ Tứ Linh.
 */
export const skipEffect: IVFXEffect = {
  kind: "skip",
  durationMs: 650,
  spawn(ctx, payload, palette) {
    const [tx, ty] = ctx.toPx(payload.target ?? [0.5, 0.14]);
    ctx.custom.seals.push({
      x: tx,
      y: ty,
      size: 36 * ctx.scale,
      color: palette.suit,
      glow: palette.glow,
      age: 0,
      life: 0.65,
    });
  },
};

/**
 * Đảo Cực (Reverse): La bàn Bát Quái lật 180° ở tâm bàn theo màu hệ.
 */
export const reverseEffect: IVFXEffect = {
  kind: "reverse",
  durationMs: 550,
  spawn(ctx, payload, palette) {
    const [cx, cy] = ctx.toPx(payload.origin ?? [0.5, 0.43]);
    ctx.custom.compasses.push({
      x: cx,
      y: cy,
      r: 48 * ctx.scale,
      suit: palette.suit,
      glow: palette.glow,
      paper: palette.paper,
      age: 0,
      life: 0.55,
    });
  },
};

/**
 * Song Ấn Phù Chú +2 (Draw 2): 2 lá bùa phù chú bay nhanh từ tụ bài tới nạn nhân,
 * đóng 2 nhịp liên tiếp (+1, +1) theo màu hệ.
 */
export const draw2Effect: IVFXEffect = {
  kind: "draw2",
  durationMs: 680,
  spawn(ctx, payload, palette) {
    const [x0, y0] = ctx.toPx(payload.origin ?? [0.5, 0.46]);
    const [x1, y1] = ctx.toPx(payload.target ?? [0.5, 0.14]);
    const offset = 16 * ctx.scale;

    ctx.custom.talismans.push({
      x0: x0 - offset,
      y0,
      x1: x1 - offset,
      y1,
      w: 18 * ctx.scale,
      h: 28 * ctx.scale,
      tilt: -0.35,
      suit: palette.suit,
      glow: palette.glow,
      paper: palette.paper,
      age: 0,
      life: 0.38,
    });
    ctx.schedule(210, () => {
      ctx.state.rings.push({
        x: x1 - offset,
        y: y1,
        r0: 6 * ctx.scale,
        r1: 32 * ctx.scale,
        width: 3,
        color: palette.suit,
        age: 0,
        life: 0.28,
      });
    });

    ctx.schedule(130, () => {
      ctx.custom.talismans.push({
        x0: x0 + offset,
        y0,
        x1: x1 + offset,
        y1,
        w: 18 * ctx.scale,
        h: 28 * ctx.scale,
        tilt: 0.35,
        suit: palette.suit,
        glow: palette.glow,
        paper: palette.paper,
        age: 0,
        life: 0.38,
      });
    });
    ctx.schedule(340, () => {
      ctx.state.rings.push({
        x: x1 + offset,
        y: y1,
        r0: 6 * ctx.scale,
        r1: 38 * ctx.scale,
        width: 3.5,
        color: palette.glow,
        age: 0,
        life: 0.32,
      });
    });
  },
};

/**
 * Hoán Khí (Wild): Bóng hồn Linh Thú mới (Long / Phụng / Lân / Quy) hiện lên mờ ảo rồi tan vào bàn.
 */
export const wildEffect: IVFXEffect = {
  kind: "wild",
  durationMs: 880,
  spawn(ctx, payload, palette) {
    const [cx, cy] = ctx.toPx(payload.origin ?? [0.5, 0.44]);
    const suit = payload.suit ?? "long";
    ctx.custom.spirits.push({
      x: cx,
      y: cy,
      size: 118 * ctx.scale,
      suit,
      color: palette.suit,
      glow: palette.glow,
      age: 0,
      life: 0.88,
    });
  },
};

/**
 * Linh Bạo +4 (Wild 4): 2 nhịp gọn & uy lực:
 * - Nhịp 1 (0ms): Tứ Linh Trận (4 vòng cung Long-Phụng-Lân-Quy) tụ vào tâm bàn.
 * - Nhịp 2 (240ms -> 460ms): 1 luồng linh lực theo hệ đã chọn phóng tới nạn nhân & hiện hồn Linh Thú.
 */
export const wild4Effect: IVFXEffect = {
  kind: "wild4",
  durationMs: 1050,
  spawn(ctx, payload, palette) {
    const [cx, cy] = ctx.toPx(payload.origin ?? [0.5, 0.44]);
    const [tx, ty] = ctx.toPx(payload.target ?? [0.5, 0.14]);
    const suit = payload.suit ?? "long";

    ctx.custom.formations.push({
      x: cx,
      y: cy,
      r0: 76 * ctx.scale,
      r1: 14 * ctx.scale,
      colors: palette.allSuits,
      age: 0,
      life: 0.34,
    });

    ctx.schedule(240, () => {
      ctx.state.beams.push({
        x0: cx,
        y0: cy,
        cx: (cx + tx) * 0.5,
        cy: (cy + ty) * 0.5 - 24 * ctx.scale,
        x1: tx,
        y1: ty,
        color: palette.glow,
        age: 0,
        life: 0.36,
      });
    });

    ctx.schedule(460, () => {
      ctx.state.rings.push({
        x: tx,
        y: ty,
        r0: 12 * ctx.scale,
        r1: 72 * ctx.scale,
        width: 4.5,
        color: palette.glow,
        age: 0,
        life: 0.45,
      });
      ctx.custom.spirits.push({
        x: tx,
        y: ty,
        size: 80 * ctx.scale,
        suit,
        color: palette.suit,
        glow: palette.glow,
        age: 0,
        life: 0.58,
      });
    });
  },
};

/**
 * Nhắc Rút Bài (Draw Prompt): Bộ bài tự phát sáng bằng CSS (.tl-draw-stack[data-needs-draw="true"]).
 */
export const drawPromptEffect: IVFXEffect = {
  kind: "draw_prompt",
  durationMs: 0,
  spawn() {
    // Intentionally handled solely by the draw deck's CSS glow.
  },
};

export const ALL_VFX_EFFECTS: readonly IVFXEffect[] = [
  skipEffect,
  reverseEffect,
  draw2Effect,
  wildEffect,
  wild4Effect,
  drawPromptEffect,
];

export function createDefaultVFXManager(): VFXManager {
  const manager = new VFXManager();
  for (const effect of ALL_VFX_EFFECTS) {
    manager.register(effect);
  }
  return manager;
}
