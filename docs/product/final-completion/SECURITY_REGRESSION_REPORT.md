# Skillority — Security Regression Report

**Date:** 2026-12-02

## 1. Security Controls Verified (`VERIFIED`)
1. **Email Verification Enforcement (`VSEC-01`):** `requireVerified` mounted on protected routes in `learning`, `assessment`, `wallet`, `community`, `messaging`, `course`, and `career` routers; public `/assessments/verify/:credentialId` and `/wallet/packages` preserved.
2. **Resend Cooldown & Token Hygiene:** 60-second `RESEND_COOLDOWN` (`429`) enforced in `auth.controller.js`; raw password reset tokens no longer logged to console.
3. **Wallet Ledger Integrity:** `registerStudent` now atomically records a `CREDIT_BONUS` `WalletTransaction` (`100` coins) alongside wallet creation so `Wallet.balance` matches transaction sums (`0` mismatches in `staging:test:db`).
4. **100% Course Completion Gate (`VSEC-02`):** `submitFinalAssessment` enforces `progressPercent >= 100` (`400 COURSE_INCOMPLETE`).
5. **Audit Trail (`VSEC-03`):** `AuditLog` (`recordAuditEvent`) logs course approvals/rejections, instructor invites/acceptances/revocations, and opportunity moderation with sensitive keys stripped.
6. **Profile Visibility Enforcement:** `profile.controller.js` enforces `PRIVATE` (`403`) and `RECRUITERS_ONLY` (`403` for non-`COMPANY`/`ADMIN`).
7. **Cookie-First Sessions & `UserSettings` Upsert:** `skillority_token` `localStorage` fallback restricted to `isNodeTestEnv`; concurrent `UserSettings` `P2002` fixed via `prisma.userSettings.upsert`.
8. **Fail-Closed Staging Guard:** `backend/scripts/run-staging.mjs` rejects any database name other than `skillority_staging`.

## 2. Automated Security & Unit Totals
- `auth.unit.test.js`: **10/10 PASS**
- `phase1.unit.test.js`: **5/5 PASS**
- `phase4_5.unit.test.js`: **5/5 PASS**
- `final_remediation.unit.test.js`: **22/22 PASS**
- **Total:** **42/42 PASS**
