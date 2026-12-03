---
name: roblox-rbxlx-builder
description: Generate valid Roblox Studio XML (.rbxlx) place files with Workspace, Lighting, ReplicatedStorage, ServerScriptService, StarterGui, and StarterPlayer.
suite: roblox-game-dev
profiles: [kitsune]
---

# Roblox `.rbxlx` XML Place Builder

## XML Place Schema
Every `.rbxlx` file must be well-formed XML rooted at `<roblox version="4">` with `<External>null</External>` and `<External>nil</External>` headers and unique `referent` attributes (`RBX...`) across every `<Item>`.
Include all core services:
- `Workspace` (Terrain, SpawnLocation, multi-part 3D `Model`s, checkpoints, vehicles)
- `Lighting` (`Technology`, `ClockTime`, `Atmosphere`, `Sky`, `BloomEffect`, `SunRaysEffect`)
- `ReplicatedStorage` (Remotes folder, shared `ModuleScript`s, `Animations` `KeyframeSequence`s)
- `ServerScriptService` (`Script`s for game loop, economy, DataStore, procedural setup)
- `StarterGui` (`ScreenGui` HUD, shop panels, labels/buttons)
- `StarterPlayer` -> `StarterPlayerScripts` (`LocalScript`s for controls, camera, UI, `TweenService` effects)

## XML Escaping & Validation
- Wrap Luau source inside `<ProtectedString name="Source"><![CDATA[...]]></ProtectedString>` (never leave raw `]]>` unescaped inside CDATA).
- Use `create_roblox_game_rbxlx` to assemble full `.rbxlx` files and run `validate_luau_syntax` (plus `ReliabilityGate.self_verify_workspace`) to verify both XML validity and embedded Luau syntax.
