---
name: fastapi-production-api
description: Production async FastAPI backends with Pydantic v2 validation, SSE streaming, CORS, and lifespan cleanup.
suite: backend
profiles: [gemini_4_neon, gemini_4_hydrogen]
---

# FastAPI Production API Engineering

## Architecture Checklist
1. **App Factory & Lifespan**: Expose `create_app()` with an `asynccontextmanager` lifespan that connects external services cleanly and cancels background tasks on shutdown.
2. **Strict Request Validation**: Enforce bounds (`> 0`, `Literal[...]`, regex constraints, attachment extension/size limits) in Pydantic models so malformed payloads return structured `400`/`422` errors.
3. **Resilient SSE Streaming**: Use per-subscriber `asyncio.Queue` fan-out with periodic heartbeat pings and disconnection checks (`await request.is_disconnected()`).
4. **Testing**: Cover happy paths, 404/422 error paths, concurrent requests, and persistence across restarts with `httpx.AsyncClient`.
