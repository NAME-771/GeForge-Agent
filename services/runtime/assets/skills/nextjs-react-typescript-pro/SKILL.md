---
name: nextjs-react-typescript-pro
description: Next.js App Router, strict TypeScript, Server Actions, Tailwind layouts, and zero-waterfall rendering.
suite: web
profiles: [gemini_4_neon, gemini_4_hydrogen]
---

# Next.js, React & TypeScript Pro

## Engineering Standards
1. **Server-First Data Fetching**: Fetch data in React Server Components (`async` components) with parallel `Promise.all` to eliminate client waterfalls.
2. **Strict Type Safety**: Zero `any`; validate all API/Server Action payloads with Zod and narrow unknown errors explicitly.
3. **Clean Component Boundaries**: Push `'use client'` strictly to interactive leaves (forms, dialogs, charts). Keep state colocated and avoid redundant `useEffect` sync loops.
4. **Verification**: Always run `npx tsc --noEmit`, `npm run build`, and verify live DOM & console errors in GeForge Browser.
