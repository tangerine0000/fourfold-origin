---
type: reference
title: "Open Decisions (Owner-Only)"
purpose: "Track deferred Tier 2 product and multiplayer design questions awaiting owner confirmation"
status: active
applies_to: ["docs/wiki/references/open-decisions.md"]
---

# Open Decisions

Non-blocking Tier 2 items deferred past the Phase 1 foundation & Phase 2 `classic` MVP. Resolve via a `docs/agent/templates/game-design-card.md` review before implementing.

| # | Topic | Options & Trade-offs | Current Default / MVP Behavior |
|---|---|---|---|
| 1 | `'tu-linh-skills'` Mode (Per-Beast Spirit Abilities) | Define active/passive abilities for Long, Phụng, Lân, Quy and energy/cooldown balance vs. keeping classic-only. | Engine exposes `mode: "classic"` + `RuleModeHooks`; MVP runs `"classic"` only. |
| 2 | Online Multiplayer Architecture | Client-authoritative P2P vs. WebSocket server reusing `src/engine/`. | Offline 1 human + 3 deterministic client bots. |
