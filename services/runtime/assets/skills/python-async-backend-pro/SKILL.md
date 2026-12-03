---
name: python-async-backend-pro
description: Design resilient async Python 3.12 backends with FastAPI, Pydantic v2, httpx, SQLite/WAL, structured SSE streaming, and clean lifecycle shutdown.
suite: telegram-dev
profiles: [gemini_4_neon, gemini_4_hydrogen, gemini_4_carbon]
---

# Python Async Backend Pro

## Architecture & Concurrency Rules
- Target Python 3.12 with `from __future__ import annotations`, explicit type hints, and Pydantic v2 `BaseModel` validation for API payloads and config schemas.
- Never block the `asyncio` event loop with synchronous `time.sleep`, blocking `sqlite3` heavy writes, or synchronous `subprocess.run` — offload blocking work via `asyncio.to_thread` or `asyncio.create_subprocess_exec`.
- Configure `httpx.AsyncClient` with explicit connect/read timeouts and reuse or cleanly close via `async with`.
- For SQLite persistence, enable `PRAGMA journal_mode=WAL;` and `PRAGMA foreign_keys=ON;` with atomic temp-file writes (`os.replace`) for JSON/config artifacts.
- On Windows, pass `creationflags=subprocess.CREATE_NO_WINDOW` for background helper processes and handle `sys.stdout is None` / `sys.stderr is None` safely for `--windowed` PyInstaller builds.
