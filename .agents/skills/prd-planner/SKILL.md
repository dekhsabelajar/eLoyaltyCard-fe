---
name: prd-planner
description: Frontend Planning & UI/UX Architecture skill for E-Loyalty Card (Gemini 4 Hydrogen ExtraHigh). Maps PRD.md flows to Next.js App Router pages and Luxury Design System.
---
# Frontend PRD Planner Skill (ExtraHigh Reasoning)

## Procedure
1. Reference `../eLoyaltyCard-be/docs/PRD.md` for all 3 personas:
   - **Customer (`/c/[slug]`)**: No-login WhatsApp entry, Digital Loyalty Card (Navy + Soft Gold), Stamp Tracker, Circular Progress Ring, QR Code, Realtime stamp animation, Reward tiers.
   - **Cashier PWA (`/cashier`)**: Branch selector + 6-digit PIN login, Live QR Camera Scanner (auto-stamp with default menu + menu override), Photo QR fallback, Manual WA fallback, Cooldown warning, 5-min Undo button, Redeem tab, Bottom Navigation.
   - **Owner Dashboard (`/owner`)**: Onboarding with 8 business templates, Tiered Rewards CRUD, Card Customizer (logo, colors, stamp icons), Analytics Dashboard, "Perlu Disapa" (>30 days inactive + `wa.me` link), Multi-branch & Cashier PIN management, Excel `.xlsx` Export, Data Archiving (>12 months), Light/Dark Mode toggle.
2. Document component tree, API hooks, and PWA manifest in `docs/FRONTEND_PLAN.md`.
