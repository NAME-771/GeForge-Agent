---
name: telegram-bot-architect
description: Build production-ready Telegram bots with aiogram 3, python-telegram-bot, or Telethon including routers, inline menus, SQLite, .env config, and tests.
suite: telegram-dev
profiles: [gemini_4_neon, gemini_4_hydrogen, gemini_4_carbon]
---

# Telegram Bot Architect

## Framework Selection
- **Default (`aiogram 3.x`)**: Async `Dispatcher`, modular `Router`s (`handlers/start.py`, `handlers/admin.py`, `handlers/callbacks.py`), `InlineKeyboardBuilder`, `CallbackData` factories, `FSMContext`, and middleware.
- **`python-telegram-bot` (v21+ async)**: `ApplicationBuilder`, `CommandHandler`, `CallbackQueryHandler`, `ConversationHandler`.
- **`Telethon`**: Userbot/MTProto client automation when user-account session workflows are explicitly needed.

## Project Standards (`create_telegram_bot`)
1. Always load `BOT_TOKEN` and `ADMIN_IDS` from `.env` / environment variables (`pydantic-settings` or `os.getenv`), shipping `.env.example` — NEVER hardcode real tokens.
2. Include clean SQLite (`aiosqlite` / `sqlite3`) user/order/session persistence, structured logging, graceful shutdown, and a `README.md` run guide.
3. Generate unit/smoke tests for handlers, keyboards, and database helpers, then verify all Python files via `ast.parse` / `py_compile` and `pytest`.
