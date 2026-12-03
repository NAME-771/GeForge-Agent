---
name: roblox-physics-car-and-mechs
description: Constraints rigging (HingeConstraint, CylindricalConstraint, Spring) for realistic vehicles and mechs.
suite: roblox
profiles: [kitsune]
---

# Roblox Physics Vehicles & Mechs

## Mechanical Rigging Playbook
1. **Suspension Geometry**: Attach wheel hubs to chassis via `Attachment` pairs + `CylindricalConstraint` (steering/spin) paired with tuned `SpringConstraint` (`Stiffness`, `Damping`, `FreeLength`).
2. **Drive Train & Stability**: Drive rear/all `HingeConstraint` `AngularVelocity` proportional to `VehicleSeat.ThrottleFloat`; apply `AngularVelocity`/anti-roll gyro stabilization to prevent flip-overs.
3. **Articulated Mechs**: Connect torso, shoulders, elbows, hips, and knees with `Motor6D` rigs driven smoothly via `RunService.Stepped` inverse/forward kinematics and `LinearVelocity`.
4. **Syntax Validation**: Validate all generated Luau scripts and `.rbxlx` files with `validate_luau_syntax`.
