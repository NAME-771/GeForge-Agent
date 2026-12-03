---
name: roblox-datastore-security
description: Safe Roblox DataStoreService persistence with retry/pcall, session locking, BindToClose saving, and server-side RemoteEvent anti-exploit guards.
suite: roblox-game-dev
profiles: [kitsune, gemini_4_carbon]
---

# Roblox DataStore & Server Security

## Persistence Best Practices
1. Wrap every `DataStoreService:GetAsync` / `SetAsync` / `UpdateAsync` call in `pcall` with bounded exponential backoff retries.
2. Prefer `UpdateAsync` over `SetAsync` for player currencies and inventories to avoid overwriting newer saves.
3. Implement `game:BindToClose()` to flush dirty player data on shutdown (respecting Studio quick-exit checks via `RunService:IsStudio()`).
4. Auto-save on a 60–90s interval and on `Players.PlayerRemoving`, tracking dirty flags cleanly.

## Server Authority & Remote Security
- Type-check every `OnServerEvent` / `OnServerInvoke` argument (`typeof(arg) == "string"`, finite number checks `arg == arg and math.abs(arg) < 1e9`, positive integers).
- Rate-limit per-player remote calls with a token bucket or timestamp table.
- Never allow clients to pass raw currency amounts, item prices, or target damage values.
