---
name: qa-verifier
description: Testing & Verification skill for E-Loyalty Card Frontend. Runs lint, typecheck, build, unit tests, and E2E API integration checks.
---
# QA Verifier Skill (Frontend)

## Verification Checklist
1. `npm run lint` passes with 0 errors.
2. `npm run typecheck` (`tsc --noEmit`) passes.
3. `npm run build` succeeds for production Next.js build.
4. Unit/component tests pass.
5. Verify live API integration with Backend (`NEXT_PUBLIC_API_URL`) across Customer, Cashier, and Owner flows.
