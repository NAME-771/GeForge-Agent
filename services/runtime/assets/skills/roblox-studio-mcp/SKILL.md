---
name: roblox-studio-mcp
description: Connect and operate Roblox Studio via MCP (roblox_studio preset) to inspect DataModel, run scripts, and sync live Studio state.
suite: roblox-game-dev
profiles: [kitsune]
---

# Roblox Studio MCP Integration

## Setup & Connection
- Enable the built-in `roblox_studio` MCP preset from Settings -> MCP Servers (`apply_preset("roblox_studio")`), or configure the user's Roblox Studio MCP bridge endpoint (`stdio`, `sse`, or `streamable_http`).
- Ensure Roblox Studio is open with the corresponding Studio MCP plugin active before calling live Studio MCP tools.

## Live Editing Workflow
1. Discover available Studio MCP tools (`mcp_roblox_studio__*`) via `MCPManager.list_tools()`.
2. Inspect current `Workspace` / `ReplicatedStorage` / `ServerScriptService` hierarchy before mutating existing scenes so user assets are preserved.
3. Apply incremental edits or sync Rojo / `.rbxlx` modules cleanly, then test in Play Solo and inspect Output logs for runtime errors.
4. When Roblox Studio is not running or unavailable, fall back to offline `.rbxlx` (`create_roblox_game_rbxlx`) + Rojo (`create_rojo_project`) + `validate_luau_syntax`.
