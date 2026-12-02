# Skillority — Staging Validation Report

**Date:** 2026-12-02  
**Canonical Staging Script:** `backend/scripts/run-staging.mjs` (`pnpm --filter backend run staging:*`)  
**Target Database:** `skillority_staging` (`cluster0.rdjpu.mongodb.net`), strictly isolated from `skillority`.

## 1. Fail-Closed Database Isolation (`VERIFIED`)
- `backend/scripts/run-staging.mjs` reads `backend/.env.staging` explicitly and aborts if `backend/.env.staging` is missing or if the parsed database name is anything other than `skillority_staging`.
- `backend/.env` (`skillority`) was never modified or targeted by any staging push, seed, cleanup, or E2E run.

## 2. Live Staging Bugs Discovered & Fixed (`VERIFIED`)
1. **Concurrent `UserSettings` Creation Race (`P2002`):** Replaced non-atomic `findUnique` + `create` with `prisma.userSettings.upsert` in `backend/src/services/profile.service.js`.
2. **Student Signup Wallet Ledger Mismatch:** `registerStudent` in `backend/src/controllers/auth.controller.js` now atomically creates a `CREDIT_BONUS` `WalletTransaction` (`100` coins) alongside wallet creation.
3. **E2E Staging Hygiene:** Added `backend/scripts/cleanup-e2e-staging.mjs` (guarded by `STAGING_ISOLATED === 'true'`) to remove temporary `e2e.unverified.*` users after E2E runs; `pnpm --filter backend run staging:test:db` passed with `0` failures.
