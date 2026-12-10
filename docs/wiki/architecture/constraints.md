---
type: architecture
title: "Technical Constraints & Invariants"
purpose: "Define hard engineering invariants for mobile layout, modularity, tokens, VFX timing, and IP hygiene"
status: active
applies_to: ["src/**", "package.json"]
---

# Technical Constraints & Invariants

1. **Strict Original IP:** Use original **Tứ Linh Tiên Hiệp** naming (*Long*, *Phụng*, *Lân*, *Quy*, *Định Thân*, *Đảo Cực*, *Song Chưởng*, *Hoán Khí*, *Linh Bạo*, *Độ Kiếp!*, *Viên Mãn*) — zero trademarked terms.
2. **Mobile Portrait & Full-Bleed Budget:** Active gameplay view spans `100dvw × 100dvh` with zero page-level vertical/horizontal scrolling (`overflow: hidden`) and supports 2–6 seats pinned to the outer perimeter around open center piles.
3. **2D Card & Sheet Invariant:** Cards use `5:7` aspect ratio and `8px–12px` corners (`--r-sm`); no 3D CSS perspective tilt.
4. **Design System Compliance:** `tabletop-ui-lint src` must exit `0` — raw colors live solely in `src/styles/tokens.css`, font sizes come from `--fs-*` tokens (or `em`), and TSX contains zero inline `style="..."` attributes or `!important` overrides.
5. **60fps Non-Blocking VFX:** Canvas 2D (`DEFAULT_VFX_TIME_SCALE = 0.5`, `~0.84s–1.36s`) and Framer Motion card transitions remain non-blocking, and honor `prefers-reduced-motion: reduce`.
6. **Modularity Ceiling:** Every `.ts`, `.tsx`, and `.css` file under `src/` stays at or below `500` lines (`check-modularity`).
7. **Zero Coupling in Engine:** `src/engine/**` remains pure TypeScript with deterministic seeded RNG (`verify-arch`).
