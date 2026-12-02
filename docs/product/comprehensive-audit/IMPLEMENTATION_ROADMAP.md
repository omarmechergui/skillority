# Skillority — Recommended Implementation Roadmap

**Conventions:** `pnpm`, JavaScript/JSX, Next.js App Router, Express + Prisma (MongoDB). No architectural rewrites required.

- **Phase 1 — P0 Core Integrity & Pedagogical Rules (Closed Beta Gate):**
  1. Enforce `80%` default passing threshold in `backend/src/services/assessment.service.js:104,185`.
  2. Add `finalAssessment` and `chapter.quiz` persistence to `course.validators.js` & `course.service.js`; wire `instructor/courses/[id]/assessment/edit/page.jsx` and `preview/page.jsx`; fix `/instructor/assessments` in `navigationConfig.js`.
  3. Build `frontend/src/app/(public)/auth/accept-invitation/page.jsx` wired to `/api/auth/instructors/invitation/:token` and `accept-invitation`.

- **Phase 2 — P1 Wire Existing Backend APIs to Unconnected Frontend Pages:**
  1. Wire `company/messages`, `company/notifications`, `instructor/notifications`, and `admin/notifications` to `messagingApi`.
  2. Wire `company/opportunities/[id]` and `[id]/edit` to `careerApi`.
  3. Wire `admin/users/[id]` and `[id]/manage` to `adminApi.updateUserStatus` (add `GET /api/admin/users/:id`).
  4. Wire `instructor/courses/[id]/lessons/create` and `lessons/[lessonId]/preview`.

- **Phase 3 — P1 Lesson Richness, Certificates & Email Verification:**
  1. Add AI voice/TTS, image/video media blocks, and 5-question quick test to Lesson Builder & Student Lesson Viewer.
  2. Add Certificate PDF download and public `/verify/[credentialId]` verification page.
  3. Implement `EmailVerificationToken` + real OTP verification on `/auth/verify-email`.

- **Phase 4 — P1/P2 Talent Discovery, Persistence & Admin Governance:**
  1. Implement Company Talent Discovery API + `SavedCandidate` & `SavedOpportunity` Prisma models.
  2. Add `AuditLog` model + `/api/admin/activity` & `/api/admin/reports` endpoints.
  3. Persist user notification/language/password settings, add Next.js `error.jsx`/`loading.jsx`, and migrate `localStorage` JWT to HttpOnly-only cookies.
