---
name: python-desktop-webview-gui
description: PyWebView EdgeChromium architecture, JS bridge hygiene, WinForms thread safety, and non-blocking UI.
suite: desktop
profiles: [gemini_4_neon, gemini_4_hydrogen]
---

# Python Desktop WebView2 Engineering

## Windows WebView2 Rules
1. **Never Expose Native Objects to `js_api`**: Keep all window/WinForms/manager references underscore-prefixed (`_main_window`) on the `js_api` object; public attributes trigger recursive `.NET AccessibilityObject` introspection crashes.
2. **Isolated `storage_path`**: Pass a dedicated `%APPDATA%` `storage_path` to `webview.start(...)` so WebView2 never locks or pollutes executable directories.
3. **Single Primary Window on Boot**: Launch only the main workspace window on boot; lazily initialize auxiliary companion/pet windows on user toggle without `hidden`+`transparent` WinForms race glitches.
4. **Windowed Stdout Guard**: Redirect `None` `sys.stdout`/`sys.stderr` under `--windowed` PyInstaller builds before launching `uvicorn`.
