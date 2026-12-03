---
name: learn-and-memory
description: Capture user preferences, architectural conventions, and project constraints into .geforge/rules.md using /learn for persistent memory.
suite: core
profiles: []
---

# Learn & Persistent Workspace Memory

## `.geforge/rules.md` Conventions
- When the user invokes `/learn <rule>` or establishes a recurring preference (coding style, naming, target framework, testing convention), save concise, actionable bullet rules into `<workspace>/.geforge/rules.md` via `ConfigManager.append_rule` / rule tools.
- Keep rules specific, non-contradictory, and scoped to the active project so they remain compact inside the `Rules` context bucket.
- Never store API keys, passwords, or private tokens inside `.geforge/rules.md`.
