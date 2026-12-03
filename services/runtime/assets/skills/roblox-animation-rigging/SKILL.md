---
name: roblox-animation-rigging
description: Self-contained Roblox Motor6D rigging, procedural CFrame animations, KeyframeSequence assets, and TweenService motion without broken IDs.
suite: roblox-game-dev
profiles: [kitsune]
---

# Roblox Animation & Rigging

## Zero-Dependency Animation Rule
Never rely on third-party `rbxassetid://...` animation IDs that fail permissions in someone else's Roblox Studio session. Always ship self-contained animations inside the `.rbxlx` or Luau codebase:
1. **Rigging (`Motor6D`)**:
   - Connect articulated limbs, wings, doors, turrets, or rotors using `Motor6D` with explicit `Part0`, `Part1`, `C0`, and `C1`.
   - Drive `Motor6D.Transform` (or `C0` offset) in `RunService.RenderStepped` / `SteHeartbeat` using smooth `CFrame.Angles` interpolation (`lerp`).
2. **Embedded `KeyframeSequence`**:
   - Author `<Item class="KeyframeSequence">` with `<Item class="Keyframe">` and `<Item class="Pose">` nodes directly in `ReplicatedStorage/Animations/` so creators can preview, export, or register animations via `KeyframeSequenceProvider:RegisterKeyframeSequence()` in Studio Play Solo immediately.
3. **`TweenService` World & UI Motion**:
   - Use `TweenService:Create(instance, TweenInfo.new(...), props)` for floating coins, pulsing portals, sliding doors, camera shake/FOV transitions, and snappy HUD open/close popups.

## Verification
- Confirm both `Motor6D` and `KeyframeSequence` / `TweenService` structures exist and pass `validate_luau_syntax`.
