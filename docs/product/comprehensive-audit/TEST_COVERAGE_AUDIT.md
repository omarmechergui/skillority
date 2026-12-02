# Skillority — Test Coverage Audit

**Existing Test Inventory:**
- **Backend Tests (`backend/tests/`):** `13` files (`auth.unit.test.js`, `auth.api.test.js`, `course.api.test.js`, `assessment-wallet.api.test.js`, `career-recruitment.api.test.js`, `profile.api.test.js`, `comprehensive.api.test.js`, `rbac.regression.test.js`, `security-audit-regression.test.js`, `security-remediation-phase1.test.js`, `security-remediation-phase2.test.js`, `security-remediation-phase5.test.js`, `stage7.e2e.test.js`).
- **Frontend Tests (`frontend/tests/`):** `8` files (`api.contracts.test.js`, `client.integration.test.js`, `course.integration.test.js`, `profile.integration.test.js`, `career-recruitment.frontend.test.js`, `student.onboarding.test.js`, `company.onboarding.test.js`, `instructor.onboarding.test.js`).
- **Playwright E2E (`e2e/`):** `7` specs (`browser.spec.js`, `career-recruitment.spec.js`, `company-onboarding.spec.js`, `course-lifecycle.spec.js`, `instructor-onboarding.spec.js`, `profile-management.spec.js`, `student-onboarding.spec.js`).

---

## 1. Tests Executed Safely in This Audit
- `node backend/tests/auth.unit.test.js` → **10/10 PASS** (bcrypt hashing, SHA-256 token hashing, JWT sign/verify, Zod schemas, `jti` uniqueness).
- `node frontend/tests/api.contracts.test.js` → **15/15 PASS** (mocked `fetch` verifying endpoint paths, methods, and response unwrapping).
- *(DB-mutating integration/E2E suites were not executed to preserve read-only audit compliance; prior results are documented in `docs/security/testing/SECURITY_FINAL_REPORT.md` and `docs/QA/HUMAN_QA_REPORT.md`.)*

## 2. Coverage Gaps Identified
1. **No Automated Test for 80% Quiz/Assessment Threshold:** `assessment.service.js:104,185` defaults to `70%` / `75%` without failing any test.
2. **Static/Mock Frontend Pages Untested:** The 26 unwired frontend pages (`company/talent/**`, `admin/activity/**`, `instructor/courses/[id]/assessment/**`, etc.) have no E2E assertions verifying real DB persistence.
3. **No Root `pnpm test` Script:** `package.json` has `lint`, `build:frontend`, `test:db`, and `seed`, but no unified `test` runner script for unit/contract tests.
4. **No Automated Test for Concurrent Wallet/Like Race Conditions:** Concurrency on `togglePostLike` and multi-tab `unlockChapterWithCoins` is untested.
