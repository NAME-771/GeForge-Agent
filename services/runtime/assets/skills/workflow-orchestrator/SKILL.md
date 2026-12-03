---
name: workflow-orchestrator
description: Coordinate structured workflows with /plan, /goal, /teamwork, /swarm, /grill-me, /boost, /schedule, and TaskSteps progress cards.
suite: core
profiles: []
---

# Workflow Orchestrator

## Slash Command & Swarm Playbook
- **`/plan`**: Draft a clear, concrete Implementation Plan with files, interfaces, and verification steps; wait for user `Proceed` approval before writing code.
- **`/goal`**: Iterate through `update_steps` (`pending` -> `in_progress` -> `done`) and self-verification until all acceptance criteria pass.
- **`/swarm` / `/teamwork`**: Decompose complex work across parallel specialist roles (`Planner`, `Coder`, `Browser QA`, `Reviewer`) with clean file ownership and live status updates.
- **`/grill-me`**: Ask sharp, high-leverage clarifying questions before building ambiguous features.
- **`/boost`**: Apply deeper multi-pass analysis and stricter verification checks.
- **`/schedule`**: Register recurring or delayed background prompts cleanly via the persistent scheduler.
