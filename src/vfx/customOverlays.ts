import type { Suit } from "../engine/types";

export interface SealOverlay {
  x: number;
  y: number;
  size: number;
  color: string;
  glow: string;
  age: number;
  life: number;
}

export interface SpiritOverlay {
  x: number;
  y: number;
  size: number;
  suit: Suit;
  color: string;
  glow: string;
  age: number;
  life: number;
}

export interface FormationOverlay {
  x: number;
  y: number;
  r0: number;
  r1: number;
  colors: readonly string[];
  age: number;
  life: number;
}

export interface CompassOverlay {
  x: number;
  y: number;
  r: number;
  suit: string;
  glow: string;
  paper: string;
  age: number;
  life: number;
}

export interface TalismanOverlay {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  w: number;
  h: number;
  tilt: number;
  suit: string;
  glow: string;
  paper: string;
  age: number;
  life: number;
}

export interface CustomOverlayState {
  seals: SealOverlay[];
  spirits: SpiritOverlay[];
  formations: FormationOverlay[];
  compasses: CompassOverlay[];
  talismans: TalismanOverlay[];
}

export function createEmptyCustomOverlayState(): CustomOverlayState {
  return { seals: [], spirits: [], formations: [], compasses: [], talismans: [] };
}

const SUIT_SILHOUETTE_PATHS: Record<Suit, string> = {
  long: "M6.5 3.5 L9.5 7.5 L12.5 4 L13.8 8.2 Q18.8 8.2 21.5 11.4 L16.2 13.3 L19.8 15.6 Q15.5 16.5 13 15.2 C12.5 18.2 10.5 21 6.8 21.5 L8.8 17 L4.2 17.8 L6 13.8 L3 11.2 L6.8 10 Z",
  phung:
    "M12 2.4 C13.5 2.4 14.5 3.6 14.5 5 L16.4 5.5 L14.5 6.5 L14 8.5 C17 6.5 20.6 6.6 22.5 9.2 C19.5 10.6 17 12.6 14.2 13.2 L15.2 17.6 L17.2 21.6 L13.5 18.6 L12 22.5 L10.5 18.6 L6.8 21.6 L8.8 17.6 L9.8 13.2 C7 12.6 4.5 10.6 1.5 9.2 C3.4 6.6 7 6.5 10 8.5 L9.5 6.2 Q7.4 4.5 9 2.4 Q10.6 3.5 12 2.4 Z",
  lan: "M12 1.8 L14.1 6.5 L19.5 4.4 L18 9.2 L21.8 12.5 L18.5 15.6 L19.5 19.6 L14.8 19 L12 22.2 L9.2 19 L4.5 19.6 L5.5 15.6 L2.2 12.5 L6 9.2 L4.5 4.4 L9.9 6.5 Z",
  quy: "M12 2 C13.5 2 14.2 3.5 13.6 5.5 L15.5 6.8 L19.5 4.5 L20.5 7 L17.5 9.8 L17.5 14.2 L20.5 17 L19.5 19.5 L15.5 17.2 L13.4 18.8 L12 22.5 L10.6 18.8 L8.5 17.2 L4.5 19.5 L3.5 17 L6.5 14.2 L6.5 9.8 L3.5 7 L4.5 4.5 L8.5 6.8 L10.4 5.5 C9.8 3.5 10.5 2 12 2 Z",
};

function drawOctagon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function renderCustomOverlays(
  ctx: CanvasRenderingContext2D,
  state: CustomOverlayState,
  dt: number
): boolean {
  const { seals, spirits, formations, compasses, talismans } = state;

  for (let i = formations.length - 1; i >= 0; i -= 1) {
    const f = formations[i];
    if (!f) continue;
    f.age += dt;
    if (f.age >= f.life) {
      formations.splice(i, 1);
      continue;
    }
    const t = f.age / f.life;
    const ease = 1 - Math.pow(1 - t, 2.5);
    const radius = f.r0 + (f.r1 - f.r0) * ease;
    const rot = t * Math.PI * 1.1;
    const alpha = Math.sin(t * Math.PI);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = alpha * 0.9;
    ctx.lineCap = "round";
    for (let k = 0; k < 4; k += 1) {
      const a0 = rot + (k * Math.PI) / 2;
      const a1 = a0 + Math.PI * 0.36;
      ctx.strokeStyle = f.colors[k % f.colors.length] ?? "currentColor";
      ctx.lineWidth = 4.5 * (1 - t * 0.35);
      ctx.beginPath();
      ctx.arc(f.x, f.y, radius, a0, a1);
      ctx.stroke();
    }
    ctx.restore();
  }

  for (let i = seals.length - 1; i >= 0; i -= 1) {
    const s = seals[i];
    if (!s) continue;
    s.age += dt;
    if (s.age >= s.life) {
      seals.splice(i, 1);
      continue;
    }
    const t = s.age / s.life;
    const snap = Math.min(1, t / 0.22);
    const fade = t > 0.55 ? 1 - (t - 0.55) / 0.45 : 1;
    const octR = s.size * (1.32 - 0.32 * snap);
    const arm = s.size * 0.62;

    ctx.save();
    ctx.globalAlpha = fade * 0.92;
    ctx.strokeStyle = s.glow;
    ctx.lineWidth = 2.6;
    drawOctagon(ctx, s.x, s.y, octR);
    ctx.stroke();

    ctx.lineCap = "round";
    const p1 = Math.min(1, t / 0.14);
    const p2 = Math.max(0, Math.min(1, (t - 0.08) / 0.14));

    const drawX = (col: string, lw: number) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      if (p1 > 0) {
        ctx.beginPath();
        ctx.moveTo(s.x - arm, s.y - arm);
        ctx.lineTo(s.x - arm + 2 * arm * p1, s.y - arm + 2 * arm * p1);
        ctx.stroke();
      }
      if (p2 > 0) {
        ctx.beginPath();
        ctx.moveTo(s.x + arm, s.y - arm);
        ctx.lineTo(s.x + arm - 2 * arm * p2, s.y - arm + 2 * arm * p2);
        ctx.stroke();
      }
    };

    drawX(s.color, 6.5);
    drawX(s.glow, 2.2);
    ctx.restore();
  }

  for (let i = compasses.length - 1; i >= 0; i -= 1) {
    const cp = compasses[i];
    if (!cp) continue;
    cp.age += dt;
    if (cp.age >= cp.life) {
      compasses.splice(i, 1);
      continue;
    }
    const t = cp.age / cp.life;
    const alpha = Math.sin(t * Math.PI);
    const ease = 1 - Math.pow(1 - t, 3);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = alpha * 0.95;
    ctx.translate(cp.x, cp.y);
    ctx.rotate(ease * Math.PI);
    ctx.strokeStyle = cp.suit;
    ctx.lineWidth = 3;
    drawOctagon(ctx, 0, 0, cp.r);
    ctx.stroke();
    ctx.strokeStyle = cp.glow;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-cp.r * 0.72, 0);
    ctx.lineTo(cp.r * 0.72, 0);
    ctx.stroke();
    ctx.fillStyle = cp.paper;
    ctx.beginPath();
    ctx.arc(cp.r * 0.72, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cp.suit;
    ctx.beginPath();
    ctx.arc(-cp.r * 0.72, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (let i = talismans.length - 1; i >= 0; i -= 1) {
    const tl = talismans[i];
    if (!tl) continue;
    tl.age += dt;
    if (tl.age >= tl.life) {
      talismans.splice(i, 1);
      continue;
    }
    const t = tl.age / tl.life;
    const ease = 1 - Math.pow(1 - t, 3);
    const fade = t > 0.72 ? 1 - (t - 0.72) / 0.28 : 1;
    const x = tl.x0 + (tl.x1 - tl.x0) * ease;
    const y = tl.y0 + (tl.y1 - tl.y0) * ease;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = fade * 0.95;
    ctx.translate(x, y);
    ctx.rotate(tl.tilt * (1 - ease));
    ctx.fillStyle = tl.suit;
    ctx.strokeStyle = tl.glow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(-tl.w * 0.5, -tl.h * 0.5, tl.w, tl.h, 4);
    } else {
      ctx.rect(-tl.w * 0.5, -tl.h * 0.5, tl.w, tl.h);
    }
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = tl.paper;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -tl.h * 0.28);
    ctx.lineTo(0, tl.h * 0.28);
    ctx.stroke();
    ctx.restore();
  }

  for (let i = spirits.length - 1; i >= 0; i -= 1) {
    const sp = spirits[i];
    if (!sp) continue;
    sp.age += dt;
    if (sp.age >= sp.life) {
      spirits.splice(i, 1);
      continue;
    }
    const t = sp.age / sp.life;
    const alpha = Math.sin(t * Math.PI) * 0.78;
    const scale = (sp.size / 24) * (0.82 + 0.34 * t);
    const driftY = -18 * t;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = alpha;
    ctx.translate(sp.x, sp.y + driftY);
    ctx.scale(scale, scale);
    ctx.translate(-12, -12);
    ctx.shadowColor = sp.glow;
    ctx.shadowBlur = 18;
    ctx.fillStyle = sp.color;
    if (typeof Path2D !== "undefined") {
      const path = new Path2D(SUIT_SILHOUETTE_PATHS[sp.suit]);
      ctx.fill(path);
      ctx.strokeStyle = sp.glow;
      ctx.lineWidth = 0.8;
      ctx.stroke(path);
    }
    ctx.restore();
  }

  return (
    seals.length > 0 ||
    spirits.length > 0 ||
    formations.length > 0 ||
    compasses.length > 0 ||
    talismans.length > 0
  );
}
