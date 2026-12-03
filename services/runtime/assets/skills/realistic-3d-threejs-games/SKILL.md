---
name: realistic-3d-threejs-games
description: Build local playable 3D PBR Three.js and 2D HTML5/Pygame games with procedural textures, WAV SFX, lighting, shadows, and browser verification.
suite: roblox-game-dev
profiles: [kitsune]
---

# Realistic 3D Three.js & Local Playable Games

## Architecture
When Roblox Studio isn't required—or to give the user an instant locally playable build alongside `.rbxlx`—create complete standalone games using `build_playable_game` (`threejs`, `html5`, or `pygame`):
- **Three.js 3D PBR**: Configure `ACESFilmicToneMapping`, `PCFSoftShadowMap`, directional sunlight with shadow frustum, hemisphere/ambient sky fill, exponential distance fog, `MeshStandardMaterial` (roughness/metalness + procedural canvas/PNG textures), smooth `requestAnimationFrame` delta-time physics, keyboard/mouse controls, and responsive HUD.
- **Asset & Audio Pipeline**: Generate matching procedural PNG textures/sprites/UI and synthesized WAV SFX (`coin`, `jump`, `hit`, `explosion`, `laser`, `click`, `ambient`) via `fetch_free_assets`.

## Verification Loop
- Serve the built directory over local HTTP (or open via `browser_open` in `GeForge Browser`), test controls with `browser_interact`, capture `browser_screenshot`, and verify `browser_console_errors` returns zero JS or 404 errors.
