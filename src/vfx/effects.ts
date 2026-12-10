import { buildJaggedBolt } from "tabletop-ui/vfx2d";
import { VFXManager } from "./VFXManager";
import type { IVFXEffect } from "./types";

export const skipEffect: IVFXEffect = {
  kind: "skip",
  durationMs: 550,
  spawn(ctx, payload, palette) {
    const [tx, ty] = ctx.toPx(payload.target ?? [0.5, 0.14]);
    ctx.state.rings.push({
      x: tx,
      y: ty,
      r0: 42 * ctx.scale,
      r1: 12 * ctx.scale,
      width: 4,
      color: palette.suit,
      age: 0,
      life: 0.42,
    });
    ctx.state.rings.push({
      x: tx,
      y: ty,
      r0: 14 * ctx.scale,
      r1: 56 * ctx.scale,
      width: 2.5,
      color: palette.gold,
      age: 0,
      life: 0.52,
    });
    ctx.spawnBurst(tx, ty, 16, {
      colors: [palette.suit, palette.glow, palette.gold],
      shape: "shard",
      speedMin: 40,
      speedMax: 130,
      sizeMin: 3,
      sizeMax: 6,
      gravity: 90,
      lifeMin: 0.32,
      lifeMax: 0.54,
      additive: true,
    });
  },
};

export const reverseEffect: IVFXEffect = {
  kind: "reverse",
  durationMs: 500,
  spawn(ctx, payload, palette) {
    const [cx, cy] = ctx.toPx(payload.origin ?? [0.5, 0.43]);
    const r = 64 * ctx.scale;

    ctx.state.beams.push(
      {
        x0: cx - r,
        y0: cy,
        cx,
        cy: cy - r * 1.15,
        x1: cx + r,
        y1: cy,
        color: palette.glow,
        age: 0,
        life: 0.48,
      },
      {
        x0: cx + r,
        y0: cy,
        cx,
        cy: cy + r * 1.15,
        x1: cx - r,
        y1: cy,
        color: palette.gold,
        age: 0,
        life: 0.48,
      }
    );

    ctx.state.rings.push({
      x: cx,
      y: cy,
      r0: 18 * ctx.scale,
      r1: 88 * ctx.scale,
      width: 3.5,
      color: palette.suit,
      age: 0,
      life: 0.48,
    });

    ctx.spawnBurst(cx, cy, 18, {
      colors: [palette.suit, palette.glow, palette.gold],
      shape: "star",
      speedMin: 60,
      speedMax: 170,
      sizeMin: 3.5,
      sizeMax: 6.5,
      gravity: 40,
      lifeMin: 0.32,
      lifeMax: 0.5,
      additive: true,
    });
  },
};

export const draw2Effect: IVFXEffect = {
  kind: "draw2",
  durationMs: 1050,
  spawn(ctx, payload, palette) {
    const [x0, y0] = ctx.toPx(payload.origin ?? [0.5, 0.46]);
    const [x1, y1] = ctx.toPx(payload.target ?? [0.5, 0.14]);
    const midX = (x0 + x1) * 0.5;
    const midY = (y0 + y1) * 0.5;
    const spread = 76 * ctx.scale;

    ctx.state.rings.push({
      x: x0,
      y: y0,
      r0: 10 * ctx.scale,
      r1: 52 * ctx.scale,
      width: 3.5,
      color: palette.suit,
      age: 0,
      life: 0.48,
    });

    ctx.state.beams.push(
      {
        x0,
        y0,
        cx: midX - spread,
        cy: midY,
        x1,
        y1,
        color: palette.suit,
        age: 0,
        life: 0.62,
      },
      {
        x0,
        y0,
        cx: midX + spread,
        cy: midY,
        x1,
        y1,
        color: palette.glow,
        age: 0,
        life: 0.7,
      }
    );

    ctx.schedule(420, () => {
      ctx.state.pillars.push({
        x: x1,
        y: y1 + 12 * ctx.scale,
        w: 44 * ctx.scale,
        h: 110 * ctx.scale,
        color: palette.suit,
        age: 0,
        life: 0.52,
      });
      ctx.state.rings.push(
        {
          x: x1,
          y: y1,
          r0: 12 * ctx.scale,
          r1: 70 * ctx.scale,
          width: 4,
          color: palette.glow,
          age: 0,
          life: 0.58,
        },
        {
          x: x1,
          y: y1,
          r0: 8 * ctx.scale,
          r1: 48 * ctx.scale,
          width: 3,
          color: palette.gold,
          age: 0,
          life: 0.48,
        }
      );
      ctx.spawnBurst(x1, y1, 26, {
        colors: [palette.suit, palette.glow, palette.paper],
        shape: "ember",
        speedMin: 45,
        speedMax: 145,
        sizeMin: 3.5,
        sizeMax: 7,
        gravity: 70,
        lifeMin: 0.45,
        lifeMax: 0.68,
        additive: true,
      });
    });
  },
};

export const wildEffect: IVFXEffect = {
  kind: "wild",
  durationMs: 520,
  spawn(ctx, payload, palette) {
    const [cx, cy] = ctx.toPx(payload.origin ?? [0.5, 0.44]);
    ctx.state.rings.push(
      {
        x: cx,
        y: cy,
        r0: 14 * ctx.scale,
        r1: 145 * ctx.scale,
        width: 5,
        color: palette.suit,
        age: 0,
        life: 0.48,
      },
      {
        x: cx,
        y: cy,
        r0: 8 * ctx.scale,
        r1: 105 * ctx.scale,
        width: 3,
        color: palette.glow,
        age: 0,
        life: 0.42,
      }
    );

    ctx.spawnBurst(cx, cy, 24, {
      colors: [palette.suit, palette.glow, palette.gold],
      shape: "star",
      speedMin: 75,
      speedMax: 230,
      sizeMin: 3.5,
      sizeMax: 7,
      gravity: 55,
      lifeMin: 0.3,
      lifeMax: 0.52,
      additive: true,
    });
  },
};

export const wild4Effect: IVFXEffect = {
  kind: "wild4",
  durationMs: 1450,
  spawn(ctx, payload, palette) {
    const [cx, cy] = ctx.toPx(payload.origin ?? [0.5, 0.44]);
    const [tx, ty] = ctx.toPx(payload.target ?? [0.5, 0.14]);
    const suitColors = palette.allSuits;
    const cornerOffsets: ReadonlyArray<readonly [number, number]> = [
      [-110, -85],
      [110, -85],
      [-110, 85],
      [110, 85],
    ];

    cornerOffsets.forEach(([ox, oy], idx) => {
      const color = suitColors[idx % suitColors.length] ?? palette.gold;
      ctx.state.bolts.push({
        points: buildJaggedBolt(cx + ox * ctx.scale, cy + oy * ctx.scale, cx, cy, 6, 14),
        color,
        age: 0,
        life: 0.54,
        width: 2.8,
      });
    });

    ctx.state.rings.push({
      x: cx,
      y: cy,
      r0: 92 * ctx.scale,
      r1: 16 * ctx.scale,
      width: 3.5,
      color: palette.gold,
      age: 0,
      life: 0.5,
    });

    ctx.spawnBurst(cx, cy, 28, {
      colors: [...suitColors, palette.gold],
      shape: "star",
      speedMin: 50,
      speedMax: 160,
      sizeMin: 3.5,
      sizeMax: 7.5,
      gravity: 20,
      lifeMin: 0.48,
      lifeMax: 0.74,
      additive: true,
    });

    ctx.schedule(140, () => {
      cornerOffsets.forEach(([ox, oy], idx) => {
        const color = suitColors[idx % suitColors.length] ?? palette.gold;
        ctx.state.bolts.push({
          points: buildJaggedBolt(cx + ox * ctx.scale, cy + oy * ctx.scale, cx, cy, 6, 14),
          color,
          age: 0,
          life: 0.42,
          width: 2.4,
        });
      });
    });

    ctx.schedule(300, () => {
      const offsets = [-105, -40, 40, 105];
      offsets.forEach((off, idx) => {
        ctx.schedule(idx * 40, () => {
          const color = suitColors[idx % suitColors.length] ?? palette.gold;
          ctx.state.beams.push({
            x0: cx,
            y0: cy,
            cx: (cx + tx) * 0.5 + off * ctx.scale,
            cy: (cy + ty) * 0.5,
            x1: tx,
            y1: ty,
            color,
            age: 0,
            life: 0.66,
          });
        });
      });
    });

    ctx.schedule(680, () => {
      ctx.state.pillars.push(
        {
          x: tx,
          y: ty + 16 * ctx.scale,
          w: 64 * ctx.scale,
          h: 165 * ctx.scale,
          color: palette.gold,
          age: 0,
          life: 0.68,
        },
        {
          x: tx,
          y: ty + 16 * ctx.scale,
          w: 36 * ctx.scale,
          h: 135 * ctx.scale,
          color: palette.suit,
          age: 0,
          life: 0.6,
        }
      );
      ctx.state.rings.push(
        {
          x: tx,
          y: ty,
          r0: 14 * ctx.scale,
          r1: 88 * ctx.scale,
          width: 5,
          color: palette.gold,
          age: 0,
          life: 0.66,
        },
        {
          x: tx,
          y: ty,
          r0: 10 * ctx.scale,
          r1: 66 * ctx.scale,
          width: 3.8,
          color: palette.suit,
          age: 0,
          life: 0.58,
        },
        {
          x: tx,
          y: ty,
          r0: 8 * ctx.scale,
          r1: 46 * ctx.scale,
          width: 2.8,
          color: palette.glow,
          age: 0,
          life: 0.5,
        }
      );
      ctx.spawnBurst(tx, ty, 34, {
        colors: [...suitColors, palette.paper, palette.gold],
        shape: "confetti",
        speedMin: 55,
        speedMax: 170,
        sizeMin: 4,
        sizeMax: 8,
        gravity: 90,
        lifeMin: 0.5,
        lifeMax: 0.78,
        additive: true,
      });
    });
  },
};

export const drawPromptEffect: IVFXEffect = {
  kind: "draw_prompt",
  durationMs: 520,
  spawn(ctx, payload, palette) {
    const [ox, oy] = ctx.toPx(payload.origin ?? [0.42, 0.48]);
    ctx.state.rings.push(
      {
        x: ox,
        y: oy,
        r0: 18 * ctx.scale,
        r1: 72 * ctx.scale,
        width: 3,
        color: palette.gold,
        age: 0,
        life: 0.5,
      },
      {
        x: ox,
        y: oy,
        r0: 12 * ctx.scale,
        r1: 52 * ctx.scale,
        width: 2,
        color: palette.glow,
        age: 0,
        life: 0.42,
      }
    );
    ctx.spawnBurst(ox, oy, 14, {
      colors: [palette.gold, palette.glow, palette.paper],
      shape: "ember",
      speedMin: 38,
      speedMax: 110,
      sizeMin: 2.5,
      sizeMax: 5,
      gravity: 40,
      lifeMin: 0.28,
      lifeMax: 0.48,
      additive: true,
    });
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
