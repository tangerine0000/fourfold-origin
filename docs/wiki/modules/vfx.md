---
type: module
title: "VFX & Haptics (src/vfx, src/utils)"
purpose: "Non-blocking 60fps Canvas 2D overlay via tabletop-ui/vfx2d and safe navigator.vibrate wrapper"
status: active
applies_to: ["src/vfx/**", "src/utils/**"]
---

# VFX & Haptics (`src/vfx`, `src/utils`)

Layer 0/1 visual effects and tactile feedback subsystem combining `tabletop-ui/vfx2d` particle/beam/shockwave primitives with a graceful `navigator.vibrate` haptics toggle.

## Covers
- `VFXManager` loop (StrictMode-safe `clear()`/`attachCanvas()`, `DEFAULT_VFX_TIME_SCALE = 0.5`, and scheduled-phase RAF wakeup), `IVFXEffect` modular registry, and CSS-variable suit color resolution
- 6 modular effects (`~1.00s–2.90s` at `0.5×` speed): `skipEffect` (*Định Thân*), `reverseEffect` (*Đảo Cực*), `draw2Effect` (*Song Chưởng*, `~2.1s` twin-beam + LightPillar impact), `wildEffect` (*Hoán Khí*), `wild4Effect` (*Linh Bạo*, `~2.9s` 3-phase lightning charge, staggered 4-beam volley & twin-LightPillar burst), and `drawPromptEffect` (draw pile call-to-action ring when human must draw)
- Reduced-motion compliance (`prefers-reduced-motion: reduce`)
- `src/utils/haptics.ts` (`tap`, `draw2`, `wild4` patterns + localStorage mute toggle)

## Does Not Cover
- Rule execution or turn transitions (`src/engine/`)
- React card layout and modal components (`src/components/`)

## Code
- Source: `src/vfx/types.ts`, `src/vfx/VFXManager.ts`, `src/vfx/effects.ts`, `src/vfx/index.ts`, `src/utils/haptics.ts`
- Scoped check: `npm run typecheck && npm run lint:ds && npm run check:arch`

## Related Decisions
- [D-design-system](../decisions/D-design-system.md)
