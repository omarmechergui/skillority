# Skillority — Playwright End-to-End Testing Report

**Date:** 2026-12-02  
**Suite:** `e2e/staging-live-e2e.spec.js` (Chromium, `1440x900` desktop + `375x812` mobile viewport check)  
**Target:** Live Next.js frontend (`http://localhost:3000`) + Live Express backend (`http://localhost:5000`) connected to `skillority_staging` (zero API mocking).

## 1. Execution Summary
Command: `npx playwright test e2e/staging-live-e2e.spec.js`  
Result: **5 passed (48.2s), 0 failed**

| Test | Role / Scope | Duration | Result |
|---|---|---|---|
| 1. Unverified Signup & `requireVerified` | Public -> Student | 3.2s | **PASS** |
| 2. Student Portal Journey, Settings Persistence, Security Negatives & Mobile Layout | Student (`student.demo@skillority.app`) | 13.4s | **PASS** |
| 3. Instructor Portal Journey, Settings Persistence & Negative Checks | Instructor (`instructor.demo@skillority.app`) | 9.9s | **PASS** |
| 4. Company Portal Journey, Settings Persistence & Negative Checks | Company (`recruiter.demo@skillority.app`) | 11.2s | **PASS** |
| 5. Admin Portal Journey, Audit Logs & Public Certificate Verification | Admin (`admin.demo@skillority.app`) | 9.1s | **PASS** |

## 2. Verified Live Behaviors
- Unverified account creation (`POST /api/auth/signup/student`) blocked from `/api/learning/my-courses` (`403`) and `/api/wallet` (`403`); invalid verification code rejected (`400`).
- Browser `localStorage.getItem('skillority_token')` verified `null` (HTTP-only cookies used).
- Settings persistence verified across Student, Instructor, and Company portals with page reloads.
- Cross-role negative checks verified: Student/Instructor/Company blocked (`403`) from `/api/admin/*`; incomplete course final assessment rejected (`400`); forged credential `/api/assessments/verify/FORGED-CRED-9999` returns `404` and `/verify/FORGED-CRED-9999` renders cleanly.
- Zero uncaught `pageerror` exceptions across all 4 portals; mobile `375x812` `/student/dashboard` has zero horizontal overflow.
- Note: Automated Playwright execution is not a substitute for human exploratory QA (see `HUMAN_QA_CHECKLIST.md`).
