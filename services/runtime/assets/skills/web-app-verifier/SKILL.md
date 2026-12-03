---
name: web-app-verifier
description: Start local dev/preview servers and verify full-stack web applications end-to-end in GeForge Browser for layout, interaction, and zero console errors.
suite: core
profiles: []
---

# Web App Verifier

## End-to-End Verification Protocol
1. Ensure static assets, templates, and API endpoints are wired and served cleanly on `127.0.0.1:<port>`.
2. Open the local URL in `GeForge Browser` via `browser_open(url)`.
3. Inspect rendered DOM & styles (`browser_inspect`) and interactive logic (`browser_inspect_logic`).
4. Exercise real user journeys (form inputs, button clicks, tab switches, API requests) with `browser_interact`.
5. Capture visual verification (`browser_screenshot`) and run `browser_console_errors()` to confirm zero uncaught exceptions and zero 404/500 responses.
6. Fix any discovered issue, reload, and re-verify before reporting success.
