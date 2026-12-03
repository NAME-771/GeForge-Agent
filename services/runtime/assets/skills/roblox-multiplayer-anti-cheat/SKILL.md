---
name: roblox-multiplayer-anti-cheat
description: Server-authoritative hit validation, remote throttling, and DataStore UpdateAsync session safety.
suite: roblox
profiles: [kitsune]
---

# Roblox Multiplayer Security & Anti-Cheat

## Server-Authority Architecture
1. **Never Trust Client Remotes**: Validate parameter types (`typeof(amount) == "number"`), check `math.clamp`, NaN guards (`val == val`), range distance, and cooldown maps per `player.UserId`.
2. **Movement & Combat Sanity**: Verify raycast line-of-sight and weapon fire cadence on the server; award currency/XP exclusively in `ServerScriptService`.
3. **Atomic DataStore Persistence**: Wrap `GetAsync`/`UpdateAsync` inside `pcall` retries, bind `game:BindToClose`, and save versioned tables cleanly on `PlayerRemoving`.
4. **Zero Syntax Defects**: Verify every script via `validate_luau_syntax` before completion.
