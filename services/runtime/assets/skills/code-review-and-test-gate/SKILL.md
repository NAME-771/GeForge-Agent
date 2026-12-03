---
name: code-review-and-test-gate
description: Enforce pre-completion code review, edge-case auditing, syntax compilation, and deterministic offline pytest verification before reporting success.
suite: telegram-dev
profiles: [gemini_4_neon, gemini_4_hydrogen, gemini_4_carbon]
---

# Code Review & Test Gate

## Review Checklist
1. **Correctness & Edge Cases**: Check empty/None inputs, boundary values, concurrency/cancellation (`asyncio.CancelledError`), and error paths (fail closed on missing auth/permissions).
2. **Security & Isolation**: Verify no hardcoded secrets, no path traversal (`Path.resolve()` containment checks), and no writes outside workspace or `GEFORGE_APPDATA_DIR` during tests.
3. **Minimal Diff Discipline**: Avoid unrelated refactors outside requested scope; preserve existing public interfaces and docstrings.

## Verification Gate
- Compile modified Python files (`py_compile` / `ast.parse`).
- Run `pytest` on affected unit/integration suites using deterministic local fixtures/mocks (no flaky external network calls).
- Only report completion after the final edit passes all checks cleanly.
