---
name: ai-agent-architect
description: Multi-agent loops, Pydantic tool schemas, context compaction, failover routing, and eval harnesses.
suite: ai
profiles: [gemini_4_neon, gemini_4_hydrogen, gemini_4_carbon]
---

# AI Agent Architect

## Core Design Principles
1. **Strict Schema Contracts**: Every tool call validates against a Pydantic v2 model; malformed JSON triggers targeted deterministic repair before escalating to LLM repair.
2. **Context Window Hygiene**: Track exact token budgets across system, rules, skills, tools, and history. Auto-compact older turns at >=80% while never orphaning assistant `tool_calls` from their `tool` results.
3. **Failover & Rate-Limit Resilience**: Maintain ordered provider candidates (`429`, timeout, `5xx`, empty response) and isolate parallel worker failures cleanly in swarm orchestration.
4. **Safety & Approval Gates**: Separate read-only discovery from workspace/shell/system mutations and enforce non-bypassable OS safety guards.
