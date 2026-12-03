---
name: roblox-obby-tycoon-simulator
description: Complete Roblox gameplay loops for Obby checkpoints, Tycoon droppers/buttons, and Simulator pets, rebirths, and upgrades.
suite: roblox-game-dev
profiles: [kitsune]
---

# Roblox Obby, Tycoon & Simulator Systems

## Genre Templates
1. **Obby**:
   - Ordered `Checkpoints` folder (`Stage1..StageN`), `leaderstats.Stage`, respawn teleport on `CharacterAdded`, moving/spinning obstacle `CollectionService` tags, skip/finish portal rewards, and stage progress bar.
2. **Tycoon**:
   - Plot claiming pads, collector bank, `Dropper` -> `Conveyor` -> `Upgrader` -> `Collector` pipeline, purchase buttons unlocked sequentially (`Requires` attribute), and auto-save owned unlocks.
3. **Simulator**:
   - Collectible spawn zones (`Coins`, `Gems`, `Orbs`) with respawn timers, tool/backpack capacity upgrades, multiplier shop, `Rebirth` reset with permanent multiplier scaling, and floating follower companions.

## Economy & UX Polish
- Create `leaderstats` (`IntValue`/`NumberValue`) on `PlayerAdded` so Roblox's built-in player list updates automatically.
- Debounce `Touched` events per player (`table` cooldown) and validate purchases strictly on the server via `RemoteFunction` / `RemoteEvent`.
- Pair every pickup, purchase, and checkpoint with floating text feedback, `TweenService` pop, and synthesized SFX or local audio cues.
