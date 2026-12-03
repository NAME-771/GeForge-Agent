---
name: clean-room-web-clone-and-verify
description: Dolphin clean-room visual and functional web reverse engineering workflow via GeForge Browser CDP inspection, rebuild, and zero-error verification.
suite: browser-reverse
profiles: [dolphin, kitsune]
---

# Clean-Room Web Clone & Verification

## 4-Phase Workflow
1. **Observe Target (`GeForge Browser`)**:
   - Open target URL with `browser_open(url)`.
   - Capture visual reference with `browser_screenshot()`.
   - Extract layout, computed colors/fonts/spacing, grid/flex rules, and asset URLs with `browser_inspect()`.
   - Map interactive buttons, forms, client state, routes, localStorage keys, and XHR/fetch shapes with `browser_inspect_logic()`.
2. **Clean-Room Rebuild**:
   - Author clean, self-contained HTML/CSS/JS (or FastAPI + frontend) from scratch inside the workspace—do not blindly copy obfuscated third-party bundles or trackers.
   - Recreate both the visual design tokens (palette, typography, spacing, responsiveness) and interactive state/API logic locally.
3. **Interactive Verification**:
   - Serve the rebuilt project on `http://127.0.0.1:<port>/` and open it with `browser_open(...)`.
   - Exercise buttons, inputs, forms, and navigation via `browser_interact(...)`.
4. **Zero-Error Gate**:
   - Run `browser_console_errors()` and `browser_screenshot()`. Fix any JS runtime exceptions, broken assets, or HTTP 4xx/5xx errors and re-verify until zero errors remain.

## Ethical & Security Boundary
- Strictly clean-room UI/functional engineering only: never generate malware, exploits, credential/cookie stealers, or CAPTCHA/auth bypasses.
