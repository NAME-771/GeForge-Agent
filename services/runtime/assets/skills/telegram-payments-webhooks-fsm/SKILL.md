---
name: telegram-payments-webhooks-fsm
description: Implement aiogram 3 FSM multi-step flows, Telegram Stars/provider payments, idempotent webhook endpoints, and rate-limited admin controls.
suite: telegram-dev
profiles: [gemini_4_neon, gemini_4_carbon]
---

# Telegram Payments, Webhooks & FSM

## FSM State Machines
- Define explicit `StatesGroup` classes (`OrderFlow.choosing_item`, `OrderFlow.confirming`, `OrderFlow.paying`) with Cancel/Back inline callbacks and `state.clear()` on completion or `/cancel`.
- Persist FSM state safely (`MemoryStorage` for dev, Redis/SQLite storage for production) so incomplete flows never leave orphaned locks.

## Payments & Webhooks
1. Support Telegram Stars (`currency="XTR"`, `provider_token=""`) and payment providers cleanly: handle `PreCheckoutQuery` within 10 seconds (`answer(ok=True/False)`) and verify `SuccessfulPayment` payload/amount server-side before fulfilling orders.
2. When running via webhook (`aiohttp` / `FastAPI`), validate `X-Telegram-Bot-Api-Secret-Token` with constant-time comparison (`hmac.compare_digest`), enforce idempotency on `update_id` / `telegram_payment_charge_id`, and return HTTP 200 promptly.
3. Protect admin routes/commands with `ADMIN_IDS` whitelist filters and per-user throttling middleware.
