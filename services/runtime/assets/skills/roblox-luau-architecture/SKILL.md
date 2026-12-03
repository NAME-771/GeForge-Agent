---
name: roblox-luau-architecture
description: Modular Roblox Luau client/server/shared architecture, typed RemoteEvents, Rojo project structure, and clean service boundaries.
suite: roblox-game-dev
profiles: [kitsune, gemini_4_carbon]
---

# Roblox Luau Architecture

## Core Structure
Organize every Roblox project with strict separation between server authority, client presentation, and shared definitions:
- `ReplicatedStorage/Shared/` (`ModuleScript`): Constants, Item/Vehicle configs, `Remotes` folder definitions, and typed helper modules.
- `ServerScriptService/Server/` (`Script`): Authoritative game loop, economy/inventory mutations, validation, DataStore persistence, and anti-exploit sanity checks.
- `StarterPlayer/StarterPlayerScripts/Client/` (`LocalScript`): Camera, input handling, client prediction, VFX/SFX triggers, and UI controllers.
- `StarterGui/`: ScreenGui HUD templates and responsive layouts.

## Luau Engineering Rules
1. Use `--!strict` at the top of new Luau modules when type annotations are clear and consistent.
2. Never trust client-supplied prices, damage values, or positions without server-side bounds/cooldown checks.
3. Prefer `task.spawn`, `task.wait`, `task.delay`, and `RunService.Heartbeat` over legacy `wait()` / `spawn()`.
4. Centralize RemoteEvent/RemoteFunction creation in a single `Remotes` bootstrapper or shared folder before client scripts call `WaitForChild`.
5. Clean up connections (`RBXScriptConnection:Disconnect()`) and temporary instances using a Janitor/Maid pattern or `Destroying` listeners.

## Tooling Workflow
- Use `create_rojo_project` to scaffold `default.project.json` alongside `src/server`, `src/client`, and `src/shared`.
- Run `validate_luau_syntax` on all generated `.lua`/`.luau` scripts and `.rbxlx` files before finishing.
