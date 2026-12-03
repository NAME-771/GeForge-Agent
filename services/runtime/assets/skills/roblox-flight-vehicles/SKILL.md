---
name: roblox-flight-vehicles
description: Engineer multi-part Roblox flight vehicles (planes, gliders, jetpacks) with VehicleSeat, Motor6D rotors/wings, physics, and HUD.
suite: roblox-game-dev
profiles: [kitsune]
---

# Roblox Flight Vehicles

## Multi-Part Aircraft & Glider Design
Construct flight vehicles as articulated `Model` assemblies with `PrimaryPart` on the fuselage/chassis:
- Fuselage nose cone (`WedgePart`), cockpit canopy (`Glass`), main swept wings, tail fin/stabilizers, landing skids/wheels, thrusters (`Neon` exhaust + `ParticleEmitter` trail), and `VehicleSeat` (`HeadsUpDisplay = false`).
- Attach moving control surfaces, propellers, or wings via `Motor6D` joints so they animate smoothly during pitch, roll, bank, and boost.

## Physics & Flight Control Loop
1. Use `LinearVelocity` / `AlignOrientation` (or `VectorForce` + `AngularVelocity`) attached to a `RootAttachment` on `PrimaryPart` — avoid deprecated `BodyVelocity`/`BodyGyro` for new builds.
2. Read `VehicleSeat.ThrottleFloat` and `VehicleSeat.SteerFloat` plus `UserInputService` pitch/boost keys on the owning client (`SetNetworkOwner(player)` on seat occupy).
3. Implement stall prevention, airspeed-dependent lift, banking roll tilt, smooth camera FOV scaling (`70` -> `92` on boost), and thermal/ring checkpoints.
4. Provide a clean altimeter + airspeed + boost stamina HUD in `StarterGui`.

## Verification
- Ensure `create_roblox_game_rbxlx(..., include_flight_vehicle=True)` produces complete `VehicleSeat`, `Model`, `Motor6D`, and server/client flight scripts, verified with `validate_luau_syntax`.
