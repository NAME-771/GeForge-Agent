---
name: software-engineer
description: Core end-to-end software engineering workflow: inspect codebase, plan minimal changes, implement cleanly, and verify with builds and tests.
suite: core
profiles: []
---

# Software Engineer

## Standard Engineering Loop
1. **Explore First**: Read relevant files and existing tests before proposing or writing edits (`list_dir`, `search_files`, `read_file`). Never guess symbol names or file paths.
2. **Plan & Decompose**: Break multi-file changes into verifiable steps (`update_steps`), respecting existing project conventions and `.geforge/rules.md`.
3. **Minimal, Clean Implementation**: Edit existing files precisely (`edit_file`) or add modular files (`write_file`) with clear error handling and type annotations.
4. **Verify**: Run syntax/build checks and project tests (`run_command` -> `pytest` / linter) after the final edit; fix any regressions before concluding.
