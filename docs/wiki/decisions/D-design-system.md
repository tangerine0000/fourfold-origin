---
id: D-design-system
type: decision
title: "Gạch Bông Design System Integration & Tailwind v4 Bridge"
purpose: "Standardize tabletop-ui token inheritance, Tứ Linh suit tokens, 2D card rule, and CSS cascade layering"
status: accepted
standing: review
date: 2026-12-09
review_by: 2027-03-09
applies_to: ["DESIGN_SYSTEM.md", "src/styles/**", "src/components/**"]
---

# Gạch Bông Design System Integration & Tailwind v4 Bridge

## Rule (TL;DR)
- Import `tabletop-ui` v0.1.2 (`tokens.css`, `fonts.css`, `motion.css`, `ui.css`, `themes/jade-imperial.css`) inside explicit CSS `@layer` declarations **before** `@import "tailwindcss";` and `./tokens.css`.
- Declare game-specific raw hex suit colors **only** inside `src/styles/tokens.css`; every other `.ts`, `.tsx`, and `.css` file under `src/` must pass `tabletop-ui-lint src` with zero raw colors, zero off-scale `font-size`, and zero inline `style="..."` attributes.
- Keep all cards and sheets strictly 2D (`5:7` aspect ratio, `--r-sm` corners) without `!important` overrides or dynamic Tailwind class string interpolation.

## Context
`Tứ Linh Quy Nguyên` combines the Saigon Retro *Gạch Bông* visual foundation from `tabletop-ui` with Tailwind CSS v4 utilities and four Spirit Beast suits (`long`, `phung`, `lan`, `quy`). Without explicit `@layer` ordering, `tabletop-ui/tokens.css`'s unlayered `* { margin: 0; padding: 0; }` reset would override Tailwind's `@layer utilities` margin/padding classes.

## Decision
1. **Layered Import Order:** Declare `@layer tabletop-base, theme, base, tabletop-ui, components, utilities;` at the top of `src/styles/app.css`, layering `tabletop-ui` stylesheets beneath Tailwind utilities.
2. **Suit Tokens in `tokens.css`:** Define `--suit-long*`, `--suit-phung*`, `--suit-lan*`, `--suit-quy*`, `--suit-wild*`, card geometry, and `@theme` mappings solely in `src/styles/tokens.css` (exempted by `tabletop-ui-lint`), and apply suit accents via `data-suit` CSS selectors.
3. **2D Gạch Bông Aesthetic:** Reuse `tabletop-ui` self-hosted Vietnamese fonts (`Be Vietnam Pro`, `Saigon Digits`, opt-in `Phudu`) and 2D card geometry (`5:7`, `--r-sm`, `0.12` watermark opacity).

## Trade-off accepted
We avoid inline `style="..."` props and dynamic utility string assembly (`bg-${suit}`) in React components, preferring declarative `data-*` attributes and static CSS/Tailwind classes so static linters remain deterministic.

## Impossibilities & Consequences
- Ad-hoc `#hex`, `rgb()`, or `hsl()` literals in React components, VFX TypeScript modules, or `app.css` fail CI via `tabletop-ui-lint`.
- 3D CSS `perspective`/`rotateX`/`rotateY` card tilts are prohibited across card faces and modals.

## Revisit when
- `tabletop-ui` natively ships Tứ Linh suit presets or changes its CSS reset layering in a future major release.
