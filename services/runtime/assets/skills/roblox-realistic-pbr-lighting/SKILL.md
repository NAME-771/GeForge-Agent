---
name: roblox-realistic-pbr-lighting
description: Configure realistic Roblox Future lighting, Atmosphere, Sky, SunRays, Bloom, DepthOfField, PBR materials, and terrain scripts.
suite: roblox-game-dev
profiles: [kitsune]
---

# Roblox Realistic PBR Lighting & Atmosphere

## Target Stack (`style="realistic"`)
When building realistic Roblox environments, configure `Lighting` and post-processing effects explicitly inside `.rbxlx` and startup scripts:
- `Lighting.Technology = Future` (enum token `4` in `.rbxlx` XML or `Enum.Technology.Future` in Luau).
- `Lighting.GlobalShadows = true`, balanced `Ambient` / `OutdoorAmbient`, realistic `ClockTime`, `GeographicLatitude`, and `EnvironmentDiffuseScale` / `EnvironmentSpecularScale` (`1.0`).
- **Atmosphere**: Realistic `Density`, `Offset`, `Color`, `Decay`, `Glare`, and `Haze` for aerial perspective.
- **Sky**: Clean celestial configuration (`SunAngularSize`, `MoonAngularSize`, `StarCount`).
- **Post-Processing**: Subtle `BloomEffect`, `SunRaysEffect`, `ColorCorrectionEffect`, and `DepthOfFieldEffect` tuned so highlights glow without washing out HUD readability.

## PBR Materials & Weather
- Use natural Roblox PBR materials (`Slate`, `Rock`, `Grass`, `WoodPlanks`, `Metal`, `Cobblestone`, `Glass`, `Sand`) and optional `MaterialVariant` templates under `MaterialService`.
- Include procedural `Terrain:FillBlock` / `FillBall` or noise heightmap generation scripts in `ServerScriptService` for rolling hills, cliffs, runways, or water bodies.
- Add optional ambient weather (`ParticleEmitter` rain/mist or wind-driven particles) when the scene mood calls for it.

## Tooling Workflow
- Invoke `create_roblox_game_rbxlx` with `style="realistic"` and verify `Future`, `Atmosphere`, `Sky`, `BloomEffect`, and `SunRaysEffect` elements are present.
