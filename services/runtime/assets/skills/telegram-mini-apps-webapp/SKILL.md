---
name: telegram-mini-apps-webapp
description: Telegram Mini Apps (WebApp SDK, initData HMAC verification, Stars payments, and dark UI themes).
suite: telegram
profiles: [gemini_4_neon]
---

# Telegram Mini Apps (WebApp) Architect

## Production Mini App Stack
1. **Verified `initData` Auth**: Validate `Telegram.WebApp.initData` server-side in Python (FastAPI) using `HMAC-SHA256` with `HMAC_SHA256("WebAppData", BOT_TOKEN)` before trusting any `user.id`.
2. **Native Telegram Theme Integration**: Sync CSS variables seamlessly with `Telegram.WebApp.themeParams`, handle `MainButton`, `BackButton`, and `HapticFeedback.impactOccurred`.
3. **Bot + Mini App Bridge**: Pair `aiogram 3` `WebAppInfo(url=...)` inline/menu keyboards with `createInvoiceLink` for Telegram Stars payments (`currency="XTR"`).
4. **Clean Env & QA**: Keep `BOT_TOKEN` strictly in `.env`; compile all Python files and verify Mini App HTML/JS with `browser_open` + `browser_console_errors`.
