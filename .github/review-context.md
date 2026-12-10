# PR Review Context — Tứ Linh Quy Nguyên (`fourfold-origin`)

1. **Engine Purity (`src/engine/`):**
   - Must stay 100% pure TypeScript with deterministic seeded RNG; no React, DOM, `window`, `framer-motion`, or `tabletop-ui` imports.
   - 108-card classic deck invariants: per suit (`long`, `phung`, `lan`, `quy`) 1× `0`, 2× `1–9`, 2× `skip` (*Định Thân*), 2× `reverse` (*Đảo Cực*), 2× `draw2` (*Song Chưởng*); plus 4× `wild` (*Hoán Khí*) and 4× `wild4` (*Linh Bạo*).
   - `mode: 'classic'` must preserve modular hooks so `'tu-linh-skills'` can plug in later without refactoring the UI loop.
2. **Design System & `tabletop-ui` Compliance:**
   - All `src/` files must pass `npx tabletop-ui-lint src` (zero raw hex/rgb/hsl outside `src/styles/tokens.css`, zero off-scale `font-size`, zero inline `style="..."`).
   - Cards and sheets remain strictly 2D (`5:7` aspect ratio, `--r-sm` rounded corners); zero `!important` overrides or dynamic Tailwind class interpolation.
   - Preserve Vietnamese diacritics (`Be Vietnam Pro`, `Saigon Digits` for `.num` counters, opt-in `Phudu` poster titles).
3. **Mobile-First Layout & 60fps VFX:**
   - Root gameplay stage fits `100dvh` with zero page scroll (`20%` opponents / `45%` table / `35%` hand).
   - VFX transitions remain tight (`0.4s–0.7s`), non-blocking, and respect `prefers-reduced-motion`.
   - Haptics (`src/utils/haptics.ts`) gracefully no-op when `navigator.vibrate` is unavailable.
