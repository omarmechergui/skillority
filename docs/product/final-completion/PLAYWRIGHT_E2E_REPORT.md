# Skillority — Playwright End-to-End Testing Report

**Date:** 2026-12-02  
**Suite:** `e2e/staging-live-e2e.spec.js` (Chromium, `1440x900` desktop + `375x812` mobile viewport)  
**Target:** Live Next.js (`http://localhost:3000`) + Live Express (`http://localhost:5000`) via fail-closed `pnpm --filter backend run staging:start` (`skillority_staging`), zero API mocking.

## 1. Execution Summary (`VERIFIED`)
Command: `npx playwright test e2e/staging-live-e2e.spec.js`  
Result: **6 passed (1.0m), 0 failed**

| Test | Role / Scope | Duration | Status |
|---|---|---|---|
| 1. Unverified Signup, `requireVerified`, Invalid Code & 60s `RESEND_COOLDOWN` | Public -> Student | 6.1s | **PASS** |
| 1b. Email Verification UI (6-digit inputs, invalid code error) | Public | 5.3s | **PASS** |
| 2. Student Portal Journey, Settings Persistence, Security Negatives & Mobile Layout | Student | 17.8s | **PASS** |
| 3. Instructor Portal Journey, Settings Persistence & Negative Checks | Instructor | 8.1s | **PASS** |
| 4. Company Portal Journey, Settings Persistence & Negative Checks | Company | 12.7s | **PASS** |
| 5. Admin Portal Journey, Audit Logs & Public Certificate Verification | Admin | 10.4s | **PASS** |

*Note: Automated Playwright E2E is classified as `VERIFIED (Automated)` and does not replace human exploratory QA (`REQUIRES HUMAN SIGN-OFF`).*
