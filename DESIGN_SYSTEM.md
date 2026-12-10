# Design System — Tứ Linh Quy Nguyên (`fourfold-origin`)

This document captures the **Saigon Retro — Gạch Bông & Bảng Hiệu** design system extracted from `monopoly-mayhem` via `tabletop-ui` (`v0.1.2`), along with the **Tứ Linh Tiên Hiệp** suit and card extensions defined in [src/styles/tokens.css](src/styles/tokens.css).

---

## 1. Inherited Core (`tabletop-ui` v0.1.2)

### CSS Load & Cascade Order
[src/styles/app.css](src/styles/app.css) declares explicit CSS layers before importing `tabletop-ui` and Tailwind CSS v4 so `tabletop-ui/tokens.css`'s `* { margin: 0; padding: 0; }` base reset never clobbers Tailwind `@layer utilities`:

```css
@layer tabletop-base, theme, base, tabletop-ui, components, utilities;

@import "tabletop-ui/tokens.css" layer(tabletop-base);
@import "tabletop-ui/fonts.css" layer(tabletop-base);
@import "tabletop-ui/motion.css" layer(tabletop-base);
@import "tabletop-ui/ui.css" layer(tabletop-ui);
@import "tabletop-ui/themes/jade-imperial.css" layer(tabletop-base);
@import "tailwindcss";
@import "./tokens.css";
```

### Color Palette (`saigon` Default & `jade-imperial` Preset)

| Group | Tokens | Saigon Retro (`:root`) | Jade Imperial (`[data-theme="jade-imperial"]`) |
|---|---|---|---|
| **Table & Recess** | `--table`, `--table-deep`, `--table-tint` | `#123430`, `#0b2421`, `#dcebe6` | `#2c151c`, `#1b0b10`, `#f0e3e0` |
| **Table Copy** | `--table-text`, `--table-soft`, `--table-muted`, `--table-dim` | `#e9dcc2`, `#cfc3aa`, `#9fbdb5`, `#6b7f7a` | `#f3e6cf`, `#decbbd`, `#c4a49c`, `#856963` |
| **Ceramic & Plaster** | `--paper`, `--plaster`, `--plaster-2`, `--plaster-edge`, `--plaster-shade` | `#fffaf0`, `#f4ead6`, `#eadcc0`, `#d2bf9b`, `#d8c8a8` | `#fffaf0`, `#f6ebd4`, `#ebdcc0`, `#d4bf9a`, `#dbc8a4` |
| **Felt & Board** | `--felt`, `--felt-line`, `--felt-dot`, `--board-hi`, `--board-lo` | `#efe3c9`, `#dcc8a2`, `#e6d3ad`, `#fff6e3`, `#b9a580` | `#f0e3c8`, `#dcc7a0`, `#e6d3ad`, `#fff7e6`, `#baa47e` |
| **Ink (on Light)** | `--ink`, `--ink-2`, `--ink-3`, `--ink-warm`, `--khaki` | `#1f1a15`, `#5c5145`, `#65594a`, `#2a1712`, `#9a8866` | `#211614`, `#5c4a45`, `#6b5750`, `#12241d`, `#9c8769` |
| **Primary Action** | `--son`, `--son-deep`, `--son-light`, `--son-bright`, `--son-bg` | `#c8372d`, `#9b2820`, `#d9473b`, `#ff7a6e`, `#fde2df` | `#1d7a5f`, `#135441`, `#269473`, `#44b895`, `#dff2eb` |
| **Ochre & Gold** | `--ochre`, `--ochre-deep`, `--gold`, `--gold-light`, `--gold-pale` | `#e3a72f`, `#b5801c`, `#f2c14e`, `#ffd56a`, `#ffe9a8` | `#d89b28`, `#a87416`, `#f0c050`, `#ffd773`, `#ffebb0` |
| **Semantic & Accent** | `--river`, `--good`, `--good-bg`, `--warn`, `--warn-bg`, `--online` | `#2b7c8c`, `#1f7a45`, `#e6f2ea`, `#8a5208`, `#fff0c2`, `#4cc38a` | `#2e7496`, `#1f7a45`, `#e6f2ea`, `#8a5208`, `#fff0c2`, `#4cc38a` |

- Transparency rule: use `color-mix(in srgb, var(--token) <pct>%, transparent)` rather than `rgba()`.
- `midnight-arcade` is also available in `tabletop-ui/themes/midnight-arcade.css`.

### Typography (Self-Hosted WOFF2)
- **UI Body & Labels (`--f-ui`):** `'Be Vietnam Pro'` (weights `400`, `600`, `700`).
- **Display / Buttons (`--f-display`, `--f-title`):** `'Be Vietnam Pro Display'` (`size-adjust: 89%`), with opt-in `.font-title-poster` (`'Phudu'`, `700–800`) for large callouts/banners (*LINH BẠO*, *VIÊN MÃN*, *ĐỘ KIẾP!*).
- **Tabular Figures (`--f-ui-num`, `--f-display-num`):** `'Saigon Digits'` (`tabular-nums`, `.num`, `.num-display`) for card counts, corner indices, and `+2`/`+4` badges.
- **Type Scale:** `--fs-2xs` (`10px`), `--fs-xs` (`11px`), `--fs-sm` (`12px`), `--fs-md` (`14px`), `--fs-lg` (`16px`), `--fs-xl` (`18px`), `--fs-2xl` (`22px`), `--fs-3xl` (`26px`), `--fs-4xl` (`34px`), `--fs-5xl` (`40px`), plus responsive `--fs-board-*` and `--fs-stage-*`.
- **Weights:** `--fw-regular` (`400`), `--fw-semibold` (`600`), `--fw-bold` (`700`), `--fw-heavy` (`700`).

### Spacing, Radii, Elevation & Layering
- **Spacing (`2px` grid):** `--sp-1` (`2px`), `--sp-2` (`4px`), `--sp-3` (`6px`), `--sp-4` (`8px`), `--sp-5` (`10px`), `--sp-6` (`12px`), `--sp-8` (`16px`), `--sp-10` (`20px`), `--sp-12` (`24px`).
- **Radii:** `--r-xs` (`4px`), `--r-sm` (`10px`), `--r-md` (`14px`), `--r-lg` (`20px`), `--r-pill` / `--r-round` (`999px`).
- **Z-Index Tokens:** `--z-base` (`0`), `--z-hud` (`15`), `--z-floating` (`24`), `--z-stage` (`25`), `--z-inspect` (`26`), `--z-banner` (`28`), `--z-topbar` (`30`), `--z-mobile-icons` (`32`), `--z-drawer` (`38`), `--z-modal` (`40`), `--z-menu` (`45`), `--z-guard` (`48`), `--z-notify` (`50`), `--z-toast` (`60`).
- **2D Elevation & Pressed Signboard Bevels:**
  - Cards & sheets are **strictly 2D** (no 3D CSS perspective tilt): `--shadow-sm`, `--shadow-card`, `--shadow-pop`, `--shadow-well`, `--shadow-panel`, `--shadow-btn`.
  - Tactile 2D bevels: `--bevel-son`, `--bevel-ochre`, `--bevel-plaster`, `--bevel-sm`.
  - Focus & highlight rings: `--ring-gold` (`0 0 0 3px var(--gold)`), `--ring-focus` (`3px solid var(--gold)`).

### Gạch Bông SVG Motif, Audio & 2D VFX Primitives
- **Table Pattern (`--table-pattern`):** Seamless `120×120` Gạch Bông SVG data-URI (corner quarter-arcs, rotated diamond, central ring, 4-petal rosette at `stroke-opacity: 0.055`), composited over `--table`.
- **SVG Paint Classes:** `.f-felt`, `.f-gold`, `.f-good`, `.f-ink`, `.f-ochre`, `.f-paper`, `.f-river`, `.f-son`, `.s-ink`, `.s-ochre`, `.s-son`, etc.
- **UI Kit (`tabletop-ui/react`):** `Button`, `IconButton`, `Chip`, `Tabs`, `Tab`, `useRovingTabs`, `Switch`, `Field`, `TextInput`, `Select`, `Card`, `Sheet`, `SheetHead`, `SheetBody`, `Modal`, `DialogShell`, `ErrorBoundary`, `Badge`, `Toast`, `Avatar`, `MoneyLabel`.
- **WebAudio (`tabletop-ui/audio`):** `createSoundEngine` / `playSound` synthesized tones.
- **Canvas 2D (`tabletop-ui/vfx2d`):** `createEmptyVfx2DState`, `createSpawnBurst`, `renderVfx2DFrame`, `buildJaggedBolt`, `drawStar`.

---

## 2. Game-Specific Extensions (`Tứ Linh Quy Nguyên`)

All game-specific colors live in [src/styles/tokens.css](src/styles/tokens.css) so `tabletop-ui-lint` keeps every component and stylesheet token-pure.

### Tứ Linh Suit Palette

| Suit | Vietnamese | Element / Visual Identity | Base Token | Deep Token | Glow Token | Tint Token |
|---|---|---|---|---|---|---|
| `long` | **Long** | Gold / Saigon Ochre | `--suit-long` (`#e3a72f`) | `--suit-long-deep` (`#b5801c`) | `--suit-long-glow` (`#ffd56a`) | `--suit-long-tint` (`#fff4d1`) |
| `phung` | **Phụng** | Terracotta / Crimson | `--suit-phung` (`#c8372d`) | `--suit-phung-deep` (`#9b2820`) | `--suit-phung-glow` (`#ff7a6e`) | `--suit-phung-tint` (`#fde2df`) |
| `lan` | **Lân** | Vintage Jade Green | `--suit-lan` (`#1d7a5f`) | `--suit-lan-deep` (`#135441`) | `--suit-lan-glow` (`#4cc38a`) | `--suit-lan-tint` (`#e2f4ec`) |
| `quy` | **Quy** | Cobalt / Ceramic Blue | `--suit-quy` (`#24598f`) | `--suit-quy-deep` (`#173b61`) | `--suit-quy-glow` (`#5fa3e6`) | `--suit-quy-tint` (`#e3effa`) |
| `wild` | **Ngũ Hành / Vô Cực** | Deep Charcoal Tile | `--suit-wild` (`#1f1a15`) | `--suit-wild-deep` (`#0b2421`) | `--suit-wild-glow` (`#f2c14e`) | `--suit-wild-tint` (`#ede6d8`) |

### Card & Mobile Portrait Layout Tokens
- **Card Geometry:** `--card-aspect: 5 / 7`, `--card-radius: var(--r-sm)` (`10px`, within `8px–12px`), `--card-bg: var(--paper)`, `--card-watermark-opacity: 0.12`, `--card-tile-pattern` (symmetric Gạch Bông SVG tile pattern for watermarks & card backs).
- **Mobile Portrait Tiers (`100dvh`, zero scroll):** `--tier-top-h: 20dvh` (opponents), `--tier-mid-h: 45dvh` (table, piles, direction, *Độ Kiếp!*), `--tier-bot-h: 35dvh` (player hand).
- **Tailwind v4 Bridge (`@theme`):** Exposes `--color-table`, `--color-paper`, `--color-plaster`, `--color-ink`, `--color-son`, `--color-ochre`, `--color-gold`, `--color-suit-{long,phung,lan,quy,wild}`, `--font-{ui,display,title,num}`, and `--radius-card`.

---

## 3. Guardrails (`tabletop-ui-lint`)
1. Run `npm run lint:ds` (`tabletop-ui-lint src`) before finishing any UI change.
2. Never place raw `#hex`, `rgb()`, or `hsl()` colors outside `src/styles/tokens.css`.
3. Never use off-scale `font-size` values (stick to `--fs-2xs`–`--fs-5xl` or `em`) or inline `style="..."` attributes in TSX/HTML.
4. Keep Tailwind utilities clean: **zero `!important` overrides** and **zero dynamic class string interpolation**.
