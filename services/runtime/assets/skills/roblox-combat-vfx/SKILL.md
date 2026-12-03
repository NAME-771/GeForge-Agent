---
name: roblox-combat-vfx
description: Authoritative Roblox melee/projectile combat, raycast hitboxes, cooldowns, ParticleEmitter VFX, and camera impact feedback.
suite: roblox-game-dev
profiles: [kitsune]
---

# Roblox Combat & VFX

## Combat Architecture
- **Hit Detection**: Use `Workspace:Raycast` or `Workspace:GetPartsInPart` / `SpatialQuery` (`OverlapParams` filtering caster character) on server verification alongside responsive client swing/cast animation.
- **State & Cooldowns**: Track per-player `lastAttackAt`, combo step (`1..3`), stun/invulnerability windows, and stamina on the server; reject out-of-range or rapid-fire requests.
- **Damage Feedback**: Apply `Humanoid:TakeDamage()`, knockback impulse, floating damage numbers (`BillboardGui` + `TweenService`), and hit-stop / camera micro-shake on client.

## VFX & Tool Polish
- Build multi-part weapon `Tool` models with `Handle`, `Trail` attachments for slash arcs, `ParticleEmitter` burst on impact, and `PointLight` flash.
- Clean up temporary VFX clones with `Debris:AddItem(vfx, 1.5)` or `task.delay`.
