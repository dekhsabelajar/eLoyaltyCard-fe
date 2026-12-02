---
name: fullstack-dev
description: Frontend development skill for E-Loyalty Card (Gemini 4 Hydrogen Low). Builds Next.js App Router + Tailwind + Framer Motion + PWA components.
---
# Fullstack Frontend Dev Skill (Low Effort / Fast Execution)

## Standards
- **Framework**: Next.js App Router + TypeScript.
- **Styling**: Tailwind CSS with CSS variables for Light Mode (`#F7F4EF`, `#E8DCC8`, `#1F2A44`, `#C6A75E`) and Dark Mode (`#121826`, `#1F2A44`, `#E8DCC8`, `#C6A75E`).
- **Animations**: Framer Motion (`pop/shimmer` on new stamp, smooth card transitions).
- **QR**: `qrcode.react` for customer QR, `html5-qrcode` for cashier live camera + image upload fallback.
- **State**: `@tanstack/react-query` for API caching & optimistic/realtime updates.
- **PWA**: `manifest.json` + service worker / offline shell for `/cashier`.
