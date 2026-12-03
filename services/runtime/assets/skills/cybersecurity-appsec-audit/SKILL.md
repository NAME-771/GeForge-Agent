---
name: cybersecurity-appsec-audit
description: Defensive AppSec review for SSRF, XSS, SQLi, path traversal, secret leaks, and command safety.
suite: security
profiles: [gemini_4_neon, gemini_4_hydrogen, dolphin]
---

# Defensive Application Security Audit

## Audit Checklist
1. **Path Traversal & File Boundaries**: Canonicalize paths via `.resolve()` and assert `.is_relative_to(workspace_root)` before reading, editing, or deleting workspace files.
2. **Command & Destructive Action Guards**: Reject OS root deletions, disk format commands, fork bombs, and obfuscated PowerShell payloads before tool execution.
3. **Secret Hygiene**: Never hardcode live API keys, Bot tokens, or OAuth secrets inside source files or committed JSON; use environment variables or masked bundles.
4. **Input & Upload Validation**: Validate magic bytes (`PNG`, `GIF`, safe `SVG` without `<script>`), MIME types, and size limits on all uploads and attachments.
