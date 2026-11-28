# SKILLORITY — Security Remediation Plan

| Priority | Finding ID | Title | Target Component | Status |
|---|---|---|---|---|
| **P1 (High)** | `FIND-01` | Cross-Course Lesson Completion Bypass | `learning.service.js`, `learning.controller.js` | Fixed & Verified |
| **P1 (High)** | `FIND-02` | Stored/Blind XSS via `javascript:` URIs | `validation.js`, `auth/profile/course/career.validators.js` | Fixed & Verified |
| **P2 (Medium)** | `FIND-03` | Access Token Valid After Logout | `auth.controller.js` | Fixed & Verified |
| **P2 (Medium)** | `FIND-04` | Prisma Error Leakage, NoSQL Operator/Null-Byte 500s, Messaging Type Confusion | `app.js`, `validation.js`, `course/community/admin/messaging.controller.js` | Fixed & Verified |
| **P2 (Medium)** | `FIND-05` | Missing Frontend Security Headers & `X-Powered-By` | `frontend/next.config.js` | Fixed & Verified |
| **P2 (Medium)** | `FIND-06` | Unbounded Pagination in Admin & Career APIs | `admin.service.js`, `career.service.js` | Fixed & Verified |
| **P3 (Low)** | `FIND-07` | Quiz Reward TOCTOU & Hardcoded Ad Secret Fallback | `assessment.service.js`, `wallet.service.js` | Fixed & Verified |
| **P3 (Low)** | `FIND-08` | Transitive/Dev Dependency Advisories (`pnpm audit`) | `package.json` / `pnpm-lock.yaml` | Accepted Risk (Track for next dep upgrade) |
| **P4 (Info)** | `FIND-09` | `localStorage` Access Token Storage | `frontend/src/lib/auth.js`, `apiClient.js` | Accepted Risk (Future cookie-only auth migration) |
