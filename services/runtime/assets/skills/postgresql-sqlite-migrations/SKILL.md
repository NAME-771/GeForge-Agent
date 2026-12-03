---
name: postgresql-sqlite-migrations
description: SQLite WAL & PostgreSQL schema design, parameterized SQL, indexes, and transactional safety.
suite: backend
profiles: [gemini_4_neon, gemini_4_hydrogen]
---

# PostgreSQL & SQLite Engineering

## Database Rules
1. **SQLite Desktop Reliability**: Enable `PRAGMA journal_mode=WAL;`, `PRAGMA foreign_keys=ON;`, thread locks (`threading.RLock`), and explicit indexes on `(foreign_key, created_at)`.
2. **PostgreSQL Production Patterns**: Use idempotent migrations, `ON DELETE CASCADE`, composite indexes matching `WHERE`/`ORDER BY`, and atomic `UPDATE ... WHERE` or transactions.
3. **Zero Injection**: Always use `?` / `$1` parameterized queries—never string-interpolate user input into SQL statements.
4. **Persistence Tests**: Verify CRUD, cascade deletes, and reload integrity across process restarts.
