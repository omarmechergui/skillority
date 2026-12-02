# Skillority — Security Regression Report

**Date:** 2026-12-02

## 1. Security Controls Verified
1. **Email Verification Enforcement (`VSEC-01`):** `requireVerified` mounted on protected routes in `learning`, `assessment`, `wallet`, `community`, `messaging`, `course`, and `career` routers; public `/assessments/verify/:credentialId` and `/wallet/packages` preserved. Verified in `final_remediation.unit.test.js` and live Playwright Test 1 (`403` on unverified access).
2. **100% Course Completion Gate (`VSEC-02`):** `assessment.service.js` (`submitFinalAssessment`) rejects `(enrollment.progressPercent ?? 0) < 100` with `COURSE_INCOMPLETE` (HTTP `400`). Verified in unit test and live Playwright Test 2.
3. **Administrative Audit Trail (`VSEC-03`):** `AuditLog` (`recordAuditEvent`) logs `COURSE_APPROVED`, `COURSE_REJECTED`, `INSTRUCTOR_INVITED`, `INSTRUCTOR_INVITATION_ACCEPTED`, `INSTRUCTOR_REVOKED`, and `OPPORTUNITY_MODERATED`. Sensitive keys (`passwordHash`, `refreshToken`, etc.) stripped in `audit.service.js`.
4. **Profile Visibility Enforcement:** `profile.controller.js` (`getPublicProfile`) enforces `UserSettings.profileVisibility` (`PRIVATE` -> `403`, `RECRUITERS_ONLY` -> `403` for non-`COMPANY`/`ADMIN` callers).
5. **Cookie-First JWT Storage:** `localStorage.getItem('skillority_token')` fallback restricted to `isNodeTestEnv` in `apiClient.js` and `auth.js`; verified `null` in browser during Playwright Test 2.
6. **5-Question Quick Test & 80% Passing Threshold:** Enforced on both lesson authoring (`course.service.js`) and submission (`assessment.service.js`).
7. **Concurrent `UserSettings` Upsert Fix:** Replaced non-atomic `findUnique` + `create` with `prisma.userSettings.upsert` to prevent `P2002` errors on concurrent requests.
8. **Rate Limiting:** `authLimiter` (20 req / 15 min) and `generalLimiter` (300 req / 15 min) active on Express routes.

## 2. Regression Suite Results
- `backend/tests/auth.unit.test.js`: **10/10 PASS**
- `backend/tests/phase1.unit.test.js`: **5/5 PASS**
- `backend/tests/phase4_5.unit.test.js`: **5/5 PASS**
- `backend/tests/final_remediation.unit.test.js`: **19/19 PASS**
