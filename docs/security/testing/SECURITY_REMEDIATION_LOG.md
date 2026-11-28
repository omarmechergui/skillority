# SKILLORITY — Security Remediation Log

1. **Created [validation.js](file:///c:/Users/USER/Desktop/skillority/backend/src/utils/validation.js):**
   - Added `isValidObjectId`, `sanitizeQueryString`, `isSafeHttpUrl`, `safeOptionalHttpUrlSchema`.
2. **Updated [learning.service.js](file:///c:/Users/USER/Desktop/skillority/backend/src/services/learning.service.js) & [learning.controller.js](file:///c:/Users/USER/Desktop/skillority/backend/src/controllers/learning.controller.js):**
   - Enforced `lesson.chapter.courseId === courseId` check (`LESSON_NOT_IN_COURSE` -> `404`).
3. **Updated [auth.validators.js](file:///c:/Users/USER/Desktop/skillority/backend/src/validators/auth.validators.js), [profile.validators.js](file:///c:/Users/USER/Desktop/skillority/backend/src/validators/profile.validators.js), [course.validators.js](file:///c:/Users/USER/Desktop/skillority/backend/src/validators/course.validators.js), [career.validators.js](file:///c:/Users/USER/Desktop/skillority/backend/src/validators/career.validators.js):**
   - Replaced permissive `.url()` and unvalidated URL strings with `safeOptionalHttpUrlSchema` / `isSafeHttpUrl` (strictly `http:`/`https:`).
4. **Updated [auth.controller.js](file:///c:/Users/USER/Desktop/skillority/backend/src/controllers/auth.controller.js):**
   - `logout()` now resolves `userId` from `refreshToken` or `accessToken` and increments `user.tokenVersion` to immediately revoke active access tokens.
5. **Updated [app.js](file:///c:/Users/USER/Desktop/skillority/backend/src/app.js):**
   - Global error handler maps Prisma `P2023` -> `400 INVALID_ID`, `P2025` -> `404 NOT_FOUND`, `entity.parse.failed` -> `400 INVALID_JSON`, and masks raw `500` error details.
6. **Updated [course.controller.js](file:///c:/Users/USER/Desktop/skillority/backend/src/controllers/course.controller.js), [community.controller.js](file:///c:/Users/USER/Desktop/skillority/backend/src/controllers/community.controller.js), [admin.controller.js](file:///c:/Users/USER/Desktop/skillority/backend/src/controllers/admin.controller.js), [messaging.controller.js](file:///c:/Users/USER/Desktop/skillority/backend/src/controllers/messaging.controller.js):**
   - Applied `sanitizeQueryString` on query filters and `isValidObjectId` + string bounds in `messaging.controller.js`.
7. **Updated [admin.service.js](file:///c:/Users/USER/Desktop/skillority/backend/src/services/admin.service.js) & [career.service.js](file:///c:/Users/USER/Desktop/skillority/backend/src/services/career.service.js):**
   - Capped pagination `limit` to `[1, 100]`, `page >= 1`, and allowlisted `sortBy` in `listOpportunities`.
8. **Updated [assessment.service.js](file:///c:/Users/USER/Desktop/skillority/backend/src/services/assessment.service.js) & [wallet.service.js](file:///c:/Users/USER/Desktop/skillority/backend/src/services/wallet.service.js):**
   - Moved `priorPassedAttempt` check inside `prisma.$transaction`; removed hardcoded ad secret fallback.
9. **Updated [next.config.js](file:///c:/Users/USER/Desktop/skillority/frontend/next.config.js):**
   - Added `poweredByHeader: false` and `async headers()` (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`).
10. **Added [security-audit-regression.test.js](file:///c:/Users/USER/Desktop/skillority/backend/tests/security-audit-regression.test.js):**
    - 13 automated unit and live API regression tests.
