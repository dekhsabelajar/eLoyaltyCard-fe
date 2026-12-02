# E-Loyalty Card — Frontend Agent Guide (`eLoyaltyCard-fe`)

## Project Overview
Next.js (App Router) + TypeScript + Tailwind CSS + Framer Motion + PWA (Kasir) frontend for the **E-Loyalty Card** platform.
Primary specification: `../eLoyaltyCard-be/docs/PRD.md` (and synced in `docs/ARCHITECTURE.md`).

## Design System (Warm & Midnight Luxury)
- **Navy**: `#1F2A44` (Primary, Dark Mode card surface, Light Mode primary text)
- **Warm Beige**: `#E8DCC8` (Light Mode card surface, Dark Mode soft text)
- **Soft Gold**: `#C6A75E` (Luxury accent, active stamps, primary CTA, progress ring)
- **Light Mode BG**: `#F7F4EF` | **Dark Mode BG**: `#121826`

## End-to-End Engineering Loop
1. **Plan** (`prd-planner` skill — *Gemini 4 Hydrogen ExtraHigh*): Map routes (`/c/[slug]`, `/cashier`, `/owner`), state/API hooks, and PWA manifest/service worker.
2. **Develop** (`fullstack-dev` skill — *Gemini 4 Hydrogen Low*): Build responsive, mobile-first components with Framer Motion animations, QR scanner/generator, and Light/Dark theme support.
3. **Test & Verify** (`qa-verifier` skill): Run `npm run lint`, `npm run build`, component/unit tests, and E2E API integration checks.
