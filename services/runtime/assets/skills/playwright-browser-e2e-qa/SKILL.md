---
name: playwright-browser-e2e-qa
description: Deterministic end-to-end UI testing with live CDP, SSE stream waiters, and zero-console-error gates.
suite: qa
profiles: [gemini_4_neon, gemini_4_hydrogen, dolphin]
---

# Browser E2E QA & Verification

## Verification Workflow
1. **Scoped Navigation Diagnostics**: Clear Chrome console/log buffers (`Runtime.discardConsoleEntries` + `Log.clear`) before every `Page.navigate` so errors are strictly scoped to the current page.
2. **No Blind Sleeps**: Wait for explicit DOM readiness, HTTP response statuses, or SSE `done` / `error` markers with bounded timeouts.
3. **Interactive State Verification**: Assert both DOM updates (`textContent`, inputs, storage) and visual screenshots (`browser_screenshot`) across user clicks and forms.
4. **Negative & Security Paths**: Verify unreachable URLs, missing selectors, and 4xx error handlers return structured JSON without crashing the host.
