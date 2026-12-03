---
name: game-finder-and-1to1-blueprint
description: Research any game by name, platform, or screenshot and synthesize a structured Game Blueprint JSON for faithful 1:1 reconstruction.
suite: roblox-game-dev
profiles: [kitsune]
---

# Game Finder & 1:1 Blueprint Synthesis

## Discovery Workflow
1. **By Name / Platform / URL**: Call `find_game_info(game_name, platform_hint, target_url)` to gather mechanics, progression loops, item lists, UI layout, visual theme, and level structure across Web/Roblox/Steam/itch.io/Wiki sources (or open pages via `browser_open` + `browser_inspect`).
2. **By Screenshot**: Call `analyze_game_screenshot(image_path)` to extract dominant palette, HUD zones, perspective, and visual cues into a structured Game Blueprint JSON.
3. **Blueprint Contract**:
   Produce and align on all 6 blueprint keys before building:
   - `identified_game`, `genre`, `palette` (`sky`, `accent`, `ground`), `hud_layout`, `mechanics`, `world_zones`.

## Reconstruction Execution
- Translate the blueprint directly into `create_roblox_game_rbxlx` (with compound 3D models, lighting style, animations, and UI) and/or `build_playable_game` so every identified mechanic and HUD element is genuinely playable.
