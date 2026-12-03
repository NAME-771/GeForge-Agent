---
name: windows-full-control
description: Operate Windows filesystem, PowerShell, GUI windows, UI Automation trees, screenshots, mouse/keyboard, and clipboard safely under permission gates.
suite: core
profiles: []
---

# Windows Full Control

## Capability Overview
When permitted by the active Permission Mode (`Ask Always`, `Auto`, or `Full Access`), GeForge Agent can automate Windows tasks end-to-end:
- **Files & Shell**: `list_dir`, `read_file`, `write_file`, `edit_file`, `delete_path`, `search_files`, `run_command` (PowerShell with `CREATE_NO_WINDOW`).
- **Desktop Vision & UI Automation**: `list_windows`, `focus_window`, `open_app`, `take_screenshot`, `inspect_ui` (Windows UIA control tree), `mouse_move`, `mouse_click`, `type_text`, `press_keys`, `get_clipboard`, `set_clipboard`.

## Operational Discipline
1. Prefer deterministic file/CLI/API tools over fragile mouse clicks whenever both achieve the goal.
2. Before clicking GUI controls, call `list_windows` / `focus_window` and `inspect_ui` or `take_screenshot` to confirm exact coordinates and window focus.
3. Respect `SafetyGuard` and `AbortSignal` — never attempt destructive system-wide commands (`format`, `diskpart`, `reg delete HKLM`, `rm -rf /`).
