# SKILLORITY — Confirmed & Documented Security Findings

All findings below were identified through source code review and/or runtime testing against `http://127.0.0.1:5000` and `http://127.0.0.1:3000`. All credentials, tokens, and secrets are redacted.

---

## FIND-01 — Cross-Course Lesson Completion Bypass (Progress & Certificate Forgery)

- **Severity:** High
- **Confidence / Status:** Fixed and Verified (Runtime Confirmed pre-fix, Verified post-fix)
- **CWE / OWASP:** CWE-840 (Business Logic Errors) / OWASP A04:2021 Insecure Design
- **Affected Component:** [learning.service.js](file:///c:/Users/USER/Desktop/skillority/backend/src/services/learning.service.js#L57-L97), [learning.controller.js](file:///c:/Users/USER/Desktop/skillority/backend/src/controllers/learning.controller.js#L24-L38)
- **Affected Endpoint:** `POST /api/learning/courses/:courseId/lessons/:lessonId/complete`
- **Preconditions:** Authenticated `STUDENT` enrolled in Course A.
- **Root Cause:** `markLessonComplete(userId, courseId, lessonId)` verified `enrollment` for `courseId` and fetched `lesson` by `lessonId`, but never verified `lesson.chapter.courseId === courseId`.
- **Impact:** A student enrolled in Course A could submit `lessonId`s from free chapters (order `0..5`) of any other Course B, inflating `progressPercent` in Course A to `100%` without unlocking Course A's paid chapters and minting a `COURSE_COMPLETION` certificate.
- **Safe PoC:** `POST /api/learning/courses/<courseAId>/lessons/<courseBLessonId>/complete` returned `HTTP 200` with `completedLessonIds` containing `<courseBLessonId>`.
- **Remediation Implemented:** Added `if (lesson.chapter.courseId !== courseId) throw new Error('LESSON_NOT_IN_COURSE');` in `learning.service.js` and mapped `LESSON_NOT_IN_COURSE` to `404 NOT_FOUND` in `learning.controller.js`.
- **Regression Test:** `FIND-01` in [security-audit-regression.test.js](file:///c:/Users/USER/Desktop/skillority/backend/tests/security-audit-regression.test.js).

---

## FIND-02 — Stored / Blind XSS via `javascript:` / `data:` URIs in URL Fields

- **Severity:** High
- **Confidence / Status:** Fixed and Verified (Runtime Confirmed pre-fix, Verified post-fix)
- **CWE / OWASP:** CWE-79 (Improper Neutralization of Input During Web Page Generation) / OWASP A03:2021 Injection
- **Affected Component:** [auth.validators.js](file:///c:/Users/USER/Desktop/skillority/backend/src/validators/auth.validators.js), [profile.validators.js](file:///c:/Users/USER/Desktop/skillority/backend/src/validators/profile.validators.js), [course.validators.js](file:///c:/Users/USER/Desktop/skillority/backend/src/validators/course.validators.js), [career.validators.js](file:///c:/Users/USER/Desktop/skillority/backend/src/validators/career.validators.js)
- **Affected Endpoints:** `PATCH /api/profiles/me`, `POST /api/auth/onboarding/company`, `POST /api/careers/opportunities/:opportunityId/apply`, `POST /api/courses`, `POST /api/careers/applications/:id/interviews`
- **Root Cause:** Zod `.url()` accepts `javascript:` and `data:` schemes (per WHATWG URL), and recruitment URL fields (`portfolioUrl`, `githubUrl`, `linkedinUrl`, `resumeUrl`, `meetingLink`) had no URL scheme validation at all. Frontend renders these values in `<a href={...} target="_blank" rel="noopener noreferrer">`.
- **Impact:** Any student or company could store `javascript:alert(...)` in profile `website`/`avatar` or job application URLs, executing arbitrary JS in a recruiter's or learner's browser upon click (Blind/Stored XSS).
- **Safe PoC:** `PATCH /api/profiles/me` with `{"avatar":"javascript:alert(1)"}` returned `200`; `POST /api/careers/opportunities/:id/apply` with `{"portfolioUrl":"javascript:alert(1)"}` returned `201`.
- **Remediation Implemented:** Created `isSafeHttpUrl` and `safeOptionalHttpUrlSchema` in [validation.js](file:///c:/Users/USER/Desktop/skillority/backend/src/utils/validation.js) permitting only `http:` and `https:` protocols, and applied them to all URL fields across all 4 validator files.
- **Regression Test:** `FIND-02a`, `FIND-02b`, `FIND-02c` in [security-audit-regression.test.js](file:///c:/Users/USER/Desktop/skillority/backend/tests/security-audit-regression.test.js).

---

## FIND-03 — Access Token Remains Valid After Logout

- **Severity:** Medium
- **Confidence / Status:** Fixed and Verified (Runtime Confirmed pre-fix, Verified post-fix)
- **CWE / OWASP:** CWE-613 (Insufficient Session Expiration) / OWASP A07:2021 Identification and Authentication Failures
- **Affected Component:** [auth.controller.js](file:///c:/Users/USER/Desktop/skillority/backend/src/controllers/auth.controller.js#L282-L320)
- **Affected Endpoint:** `POST /api/auth/logout`
- **Root Cause:** `logout()` only revoked `req.cookies.refreshToken` and cleared cookies without incrementing `user.tokenVersion`, leaving existing `accessToken`s valid until their 15-minute expiry.
- **Impact:** A stolen or residual Bearer `accessToken` remained usable after the user explicitly logged out.
- **Safe PoC:** Calling `POST /api/auth/logout` followed by `GET /api/auth/me` with the previous `Authorization: Bearer <token>` returned `HTTP 200` pre-fix.
- **Remediation Implemented:** `logout()` now extracts the user ID from `refreshToken` or `accessToken` (cookie or Bearer header), revokes the refresh token, and increments `user.tokenVersion` in DB, causing `requireAuth` to reject the token immediately with `401 SESSION_REVOKED`.
- **Regression Test:** `FIND-03` in [security-audit-regression.test.js](file:///c:/Users/USER/Desktop/skillority/backend/tests/security-audit-regression.test.js).

---

## FIND-04 — Verbose Prisma Error Leakage, Unsanitized Query Operators, Null Bytes, & Messaging Type Confusion

- **Severity:** Medium
- **Confidence / Status:** Fixed and Verified (Runtime Confirmed pre-fix, Verified post-fix)
- **CWE / OWASP:** CWE-209 (Generation of Error Message Containing Sensitive Information), CWE-20 (Improper Input Validation) / OWASP A03:2021 & A05:2021
- **Affected Component:** [app.js](file:///c:/Users/USER/Desktop/skillority/backend/src/app.js#L90-L135), [course.controller.js](file:///c:/Users/USER/Desktop/skillority/backend/src/controllers/course.controller.js), [community.controller.js](file:///c:/Users/USER/Desktop/skillority/backend/src/controllers/community.controller.js), [admin.controller.js](file:///c:/Users/USER/Desktop/skillority/backend/src/controllers/admin.controller.js), [messaging.controller.js](file:///c:/Users/USER/Desktop/skillority/backend/src/controllers/messaging.controller.js)
- **Root Cause:** Global error handler forwarded raw Prisma `P2023` / `500` error messages (`Invalid prisma.course.findUnique() invocation...`), query params were not coerced to strings or stripped of `\0`, and `POST /api/messages/conversations/:id` lacked input type validation.
- **Impact:** Attackers could trigger `500` errors to inspect internal Prisma schema/query structure and cause unhandled exceptions.
- **Remediation Implemented:** Mapped Prisma `P2023` -> `400 INVALID_ID`, `P2025` -> `404 NOT_FOUND`, `entity.parse.failed` -> `400 INVALID_JSON`, masked `500` error details, added `sanitizeQueryString()` to controllers, and added `isValidObjectId` + string validation in `messaging.controller.js`.
- **Regression Test:** `FIND-04a` through `FIND-04d` in [security-audit-regression.test.js](file:///c:/Users/USER/Desktop/skillority/backend/tests/security-audit-regression.test.js).

---

## FIND-05 — Missing Frontend Security Headers & `X-Powered-By` Disclosure

- **Severity:** Medium
- **Confidence / Status:** Fixed and Verified (Runtime Confirmed pre-fix, Verified post-fix)
- **CWE / OWASP:** CWE-693 (Protection Mechanism Failure) / OWASP A05:2021 Security Misconfiguration
- **Affected Component:** [next.config.js](file:///c:/Users/USER/Desktop/skillority/frontend/next.config.js)
- **Root Cause:** Next.js served `X-Powered-By: Next.js` without `CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, or `Permissions-Policy`.
- **Impact:** Increased clickjacking and XSS blast radius on the frontend origin (`http://localhost:3000`).
- **Remediation Implemented:** Added `poweredByHeader: false` and `async headers()` in `frontend/next.config.js`. Verified live headers on `http://127.0.0.1:3000/`.

---

## FIND-06 — Unbounded Pagination in Admin & Career Services

- **Severity:** Medium
- **Confidence / Status:** Fixed and Verified (Runtime Confirmed pre-fix, Verified post-fix)
- **CWE / OWASP:** CWE-770 (Allocation of Resources Without Limits or Throttling) / OWASP A04:2021 & API4:2023
- **Affected Component:** [admin.service.js](file:///c:/Users/USER/Desktop/skillority/backend/src/services/admin.service.js#L3-L37), [career.service.js](file:///c:/Users/USER/Desktop/skillority/backend/src/services/career.service.js)
- **Affected Endpoints:** `GET /api/admin/users`, `GET /api/careers/paths`, `GET /api/careers/opportunities`, `GET /api/careers/applications`
- **Root Cause:** `limit` parameter was not capped (`?limit=999999` returned all 654 users in one query). Also `listOpportunities` allowed arbitrary `sortBy` keys.
- **Remediation Implemented:** Capped `limit` to `[1, 100]` and `page >= 1` across `admin.service.js` and `career.service.js`, and allowlisted `sortBy` in `listOpportunities`.
- **Regression Test:** `FIND-06` in [security-audit-regression.test.js](file:///c:/Users/USER/Desktop/skillority/backend/tests/security-audit-regression.test.js).

---

## FIND-07 — Quiz Coin Reward TOCTOU Pattern & Hardcoded Ad Secret Fallback

- **Severity:** Low
- **Confidence / Status:** Fixed and Verified (Code Confirmed)
- **CWE / OWASP:** CWE-362 (Concurrent Execution using Shared Resource), CWE-798 (Use of Hard-coded Credentials)
- **Affected Component:** [assessment.service.js](file:///c:/Users/USER/Desktop/skillority/backend/src/services/assessment.service.js#L103-L135), [wallet.service.js](file:///c:/Users/USER/Desktop/skillority/backend/src/services/wallet.service.js#L59-L68)
- **Remediation Implemented:** Moved `priorPassedAttempt` check inside `prisma.$transaction` in `assessment.service.js` and removed the hardcoded secret fallback string in `wallet.service.js`.

---

## FIND-08 — Vulnerable Transitive/Dev Dependencies (`pnpm audit`)

- **Severity:** Low (dev/transitive scope)
- **Confidence / Status:** Accepted Risk — Explicitly Documented
- **Evidence:** `pnpm audit` reported 2 high (`glob` CLI `-c/--cmd`, `zod <4.6.6` constrained collection memory exhaustion) and 2 moderate (`glob` AbortSignal, `minimatch` globparts amplification).
- **Rationale:** Skillority uses `zod ^3.24.2` with bounded array lengths (`max(20)`/`max(30)`) and does not invoke `glob` CLI `-c/--cmd`. Upgrading Zod v3 to v4 is a major breaking change excluded under architectural preservation rules; track for planned dependency maintenance.

---

## FIND-09 — `localStorage` Access Token Storage Alongside `httpOnly` Cookies

- **Severity:** Low / Informational
- **Confidence / Status:** Accepted Risk — Explicitly Documented
- **Affected Component:** [auth.js](file:///c:/Users/USER/Desktop/skillority/frontend/src/lib/auth.js), [apiClient.js](file:///c:/Users/USER/Desktop/skillority/frontend/src/lib/apiClient.js)
- **Rationale:** Backend sets `httpOnly` `accessToken`/`refreshToken` cookies, while frontend also stores `skillority_token` in `localStorage` for `Authorization: Bearer` headers. Mitigated by React JSX auto-escaping, backend `safeHttpUrl` validation (FIND-02), and frontend CSP (FIND-05). Migrating entirely to cookie-only auth is recommended as a future architectural hardening step.

---

## FIND-010 — Unsanitized Query Operators & Array Parameter Pollution in Career Endpoints (`ID-8`, `ID-153`)

- **Severity:** Medium
- **Confidence / Status:** Fixed and Verified (Runtime Confirmed pre-fix, Verified post-fix via `FIND-010a`/`FIND-010b`)
- **CWE / OWASP:** CWE-20 (Improper Input Validation), CWE-943 (Improper Neutralization of Special Elements in Data Query Logic) / OWASP A03:2021 Injection
- **Affected Component:** [career.controller.js](file:///c:/Users/USER/Desktop/skillority/backend/src/controllers/career.controller.js#L1-L20)
- **Affected Endpoints:** `GET /api/careers/paths`, `GET /api/careers/opportunities`, `GET /api/careers/applications`
- **Root Cause:** `listCareerPaths` and `listOpportunities` used a local `cleanParam` helper that allowed objects (`?category[$ne]=nonexistent`) and arrays (`?category=Tech&category=Design`) through to Prisma `where` filters, triggering `PrismaClientValidationError` (`HTTP 500`). `getCompanyApplications` also passed raw `req.query` strings.
- **Safe PoC:** `GET /api/careers/paths?category[$ne]=nonexistent` and `GET /api/careers/paths?category=Tech&category=Design` returned `HTTP 500` pre-fix.
- **Remediation Implemented:** Replaced local `cleanParam` definitions with a shared module-level helper backed by `sanitizeQueryString()` from [validation.js](file:///c:/Users/USER/Desktop/skillority/backend/src/utils/validation.js) across `listCareerPaths`, `listOpportunities`, and `getCompanyApplications`.
- **Regression Test:** `FIND-010a` and `FIND-010b` in [security-audit-regression.test.js](file:///c:/Users/USER/Desktop/skillority/backend/tests/security-audit-regression.test.js) (both return `HTTP 200`, `success: true`).

---

## FIND-011 — Frontend CSP `script-src` Included `'unsafe-eval'` in Production (`ID-56`)

- **Severity:** Low / Informational
- **Confidence / Status:** Partially Remediated (Production `'unsafe-eval'` removed; `'unsafe-inline'` retained for Next.js App Router compatibility)
- **CWE / OWASP:** CWE-693 (Protection Mechanism Failure) / OWASP A05:2021 Security Misconfiguration
- **Affected Component:** [next.config.js](file:///c:/Users/USER/Desktop/skillority/frontend/next.config.js#L32-L36)
- **Root Cause:** `script-src` unconditionally included `'unsafe-eval'` alongside `'unsafe-inline'`, even though `'unsafe-eval'` is only needed by Next.js development fast-refresh.
- **Remediation Implemented:** Updated `script-src` in `frontend/next.config.js` to omit `'unsafe-eval'` when `process.env.NODE_ENV === 'production'`. Removing `'unsafe-inline'` requires nonce-based Next.js middleware CSP and is tracked as a future hardening enhancement.

---

## FIND-012 — `trust proxy: 1` Rate-Limit Bypass via Spoofed `X-Forwarded-For` When Directly Exposed (`ID-154`)

- **Severity:** Low (Configuration-Dependent)
- **Confidence / Status:** Configuration-Dependent Risk (Documented)
- **CWE / OWASP:** CWE-770 / CWE-290 (Authentication Bypass by Spoofing)
- **Affected Component:** [app.js](file:///c:/Users/USER/Desktop/skillority/backend/src/app.js#L22)
- **Evidence:** Probing `POST /api/auth/login` directly on `http://127.0.0.1:5000` with `X-Forwarded-For: 198.51.100.10` and `198.51.100.11` yielded `RateLimit-Remaining: 19` on both requests (`evidence/C7-infrastructure-crypto/C7_EVIDENCE.md`).
- **Rationale & Recommendation:** `app.set('trust proxy', 1)` is required when deployed behind a single trusted reverse proxy (Nginx/Cloudflare) that overwrites `X-Forwarded-For`, but allows rate-limit bucket spoofing if Express port `5000` is directly exposed to untrusted clients. Ensure production firewalling blocks direct access to Express outside the reverse proxy.
