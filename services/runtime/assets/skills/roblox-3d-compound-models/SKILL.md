---
name: roblox-3d-compound-models
description: Build multi-part 3D compound Roblox Models (buildings, trees, portals, props, NPCs, aircraft) instead of single placeholder cubes.
suite: roblox-game-dev
profiles: [kitsune]
---

# Roblox 3D Compound Models

## Principles
Never represent complex objects (trees, houses, portals, weapons, vehicles, crates, lamps) as single unstyled `Part` blocks. Construct structured `Model` hierarchies with named sub-parts, `PrimaryPart`, proper `PivotOffset` / `CFrame` alignment, and welded joints (`WeldConstraint`).

## Structural Guidelines
1. **Model Hierarchy**:
   - Wrap assemblies in `<Item class="Model">` with a meaningful `Name` and `PrimaryPart` reference.
   - Anchor static environment props (`Anchored = true`) and unanchor dynamic welded assemblies with `WeldConstraint` or `Motor6D` attached to `PrimaryPart`.
2. **Silhouette & Proportions**:
   - **Trees**: Multi-segment tapered trunk (`Cylinder` / stacked `Part`s), branches angled outward, layered canopy clusters (`Ball` / `WedgePart` / `Part` foliage with varied greens).
   - **Buildings**: Foundation plinth, corner pillars, recessed window frames (`Glass` + trim), pitched roof (`WedgePart` / overhang), doorframe, and interior props.
   - **Portals / Landmarks**: Stepped pedestal, glowing ring/arch pillars (`Neon` accent), particle emitter, and proximity trigger zone.
   - **Weapons / Tools**: Grip handle, crossguard, blade/barrel (`WedgePart` / `Cylinder`), energy core (`Neon`), and attachment points.
3. **Materials & Color Discipline**:
   - Combine `SmoothPlastic`, `Metal`, `WoodPlanks`, `Slate`, `Brick`, `Glass`, and restrained `Neon` accents so forms read clearly at distance.

## Tooling Workflow
- Pass detailed multi-part assembly requirements to `create_roblox_game_rbxlx` and inspect the XML `<Item class="Model">` nodes via `validate_luau_syntax`.
