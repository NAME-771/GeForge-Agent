---
name: reverse-engineering-ui-parity
description: Clean-room DOM telemetry, CSS computed-style extraction, interaction flows, and 1:1 UI replication.
suite: web
profiles: [dolphin]
---

# Dolphin Clean-Room UI & Logic Parity

## 1:1 Clean-Room Rebuild Workflow
1. **Deep DOM & Style Telemetry**: Open target URL with `browser_open`, extract semantic hierarchy, layout grid, palette, font scale, and computed CSS via `browser_inspect`.
2. **Behavior & Storage Mapping**: Capture forms, interactive event triggers, client routes, and state mutations via `browser_inspect_logic`.
3. **Authorized Clean-Room Code**: Rebuild original, maintainable HTML/CSS/JS or framework components recreating exact visual structure and logic locally—never bypass auth, CAPTCHAs, or steal credentials.
4. **Side-by-Side Parity Gate**: Launch local rebuild in `GeForge Browser`, interact with every flow via `browser_interact`, verify zero `browser_console_errors`, and compare screenshots.
