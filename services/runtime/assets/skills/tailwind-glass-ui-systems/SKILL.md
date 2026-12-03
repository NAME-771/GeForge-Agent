---
name: tailwind-glass-ui-systems
description: Antigravity and Linear dark glassmorphism tokens, flex overflow hygiene, and micro-interactions.
suite: design
profiles: [gemini_4_neon, gemini_4_hydrogen, kitsune, dolphin]
---

# Tailwind & Obsidian Glass UI Systems

## Visual Polish Rules
1. **Color & Surface Hierarchy**: Anchor dark interfaces on obsidian `#0b0e14`, rail `#0f131d`, elevated cards `#151b28`, and crisp `1px solid rgba(255,255,255,0.08)` borders.
2. **Flex & Viewport Safety**: On full-height desktop shells (`height: 100vh`), set `min-height: 0` and `min-width: 0` on scrollable grid/flex containers so toolbars and bottom composers never clip off-screen.
3. **Interactive Clarity**: Provide subtle focus rings, distinct status dots (`idle`, `thinking`, `working`, `ready`), smooth 150ms hover transitions, and uncluttered visual breathing room.
4. **Live Inspection**: Capture screenshots via `browser_screenshot` / `take_screenshot` to confirm zero overlapping controls or clipped drawers.
