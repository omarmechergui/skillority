# Skillority — Prioritized Gap Analysis (Top 20 Confirmed Gaps)

**Audit-Only Notice:** Complexity is rated `Low / Medium / High` (no fabricated time estimates).

| ID | Priority | Category | Role | Gap Summary & Evidence | Complexity |
|---|---|---|---|---|---|
| **GAP-01** | **P0** | Course Authoring | Instructor | **Assessment Builder Mock & `finalAssessment` Not Saveable:** `assessment/edit/page.jsx` uses `localStorage`; `course.validators.js:13` omits `finalAssessment`; `/instructor/assessments` in `navigationConfig.js:45` is 404. | High |
| **GAP-02** | **P0** | Business Rule | Student/Instructor | **Quiz/Assessment Passing Thresholds Wrong:** `assessment.service.js:104,185` defaults to `70%` / `75%` instead of required **80%**. | Low |
| **GAP-03** | **P0** | Auth / Onboarding | Instructor | **Missing Public Accept-Invitation UI:** `auth.routes.js:97-105` has no `/auth/accept-invitation` page. | Medium |
| **GAP-04** | **P1** | Auth / Security | Public | **Email Verification Stub:** `auth/verify-email/page.jsx` uses `setTimeout`; `auth.controller.js:49` sets `isVerified: true`. | Medium |
| **GAP-05** | **P1** | Learning / Lesson | Student/Instructor | **Lesson Viewer & Builder Missing AI Voice, Media & 5-Q Quick Test:** `lessons/[lessonId]/page.jsx` & `edit/page.jsx` lack TTS/voice, image/video, and 5-Q check. | High |
| **GAP-06** | **P1** | Talent Discovery | Company | **Talent Discovery, Saved Candidates & Candidate Profile Static:** `company/talent/**` (`NO_API_CALLS`), no backend search or `SavedCandidate` model. | High |
| **GAP-07** | **P1** | Messaging & Alerts | Company/Instructor/Admin | **Messages & Notifications Unwired:** `company/messages`, `company/notifications`, `instructor/notifications`, `admin/notifications` have `NO_API_CALLS` despite `messagingApi` existing. | Medium |
| **GAP-08** | **P1** | Opportunities | Company | **Opportunity Detail & Edit Static:** `company/opportunities/[id]/**` have `NO_API_CALLS` despite `GET/PATCH /api/careers/opportunities/:id` existing. | Low |
| **GAP-09** | **P1** | User Governance | Admin | **Admin User Detail & Status Actions Static:** `admin/users/[id]/**` have `NO_API_CALLS` despite `PATCH /api/admin/users/:id/status` existing. | Low |
| **GAP-10** | **P1** | Certificates | Student/Public | **Certificate PDF Download & Public Verification UI Missing:** No PDF export or `/verify/[credentialId]` UI for `GET /api/assessments/verify/:credentialId`. | Medium |
| **GAP-11** | **P1** | Lesson Authoring | Instructor | **Lesson Create, Lesson Preview & Assessment Preview Static:** `lessons/create`, `lessons/[lessonId]/preview`, `assessment/preview` have `NO_API_CALLS`. | Medium |
| **GAP-12** | **P2** | Saved Items | Student | **Saved Opportunities In-Memory Only:** `student/careers/page.jsx:42` uses `useState([])`; `applications/page.jsx` lacks Saved tab. | Medium |
| **GAP-13** | **P2** | Settings | All Roles | **Settings Tabs Non-Persistent:** Notification, language, password, and 2FA/session tabs in `*/settings/page.jsx` are local-only; `admin/settings` & `admin/profile` have `NO_API_CALLS`. | Medium |
| **GAP-14** | **P2** | Admin Audit | Admin | **Platform Activity, Audit Log & Reports Static:** `admin/activity/**` & `admin/reports` have `NO_API_CALLS`; no `AuditLog` model exists. | High |
| **GAP-15** | **P2** | Curriculum | Instructor | **Curriculum Reorder/Delete & Student Course Matrix Static:** `curriculum/page.jsx` lacks reorder/delete/quiz-edit; `instructor/students/[id]/courses/[courseId]` has `NO_API_CALLS`. | Medium |
| **GAP-16** | **P2** | Profile & Chat | Student | **Student Profile & Chat Gaps:** `student/profile` lacks Add Project & Talent Card PDF; `student/messages` lacks New Conversation composer & role filter tabs. | Medium |
| **GAP-17** | **P2** | Reliability | Frontend | **No Error Boundaries / `middleware.js`:** Zero `error.jsx`, `global-error.jsx`, `loading.jsx`, or `not-found.jsx` in `frontend/src/app/`. | Low |
| **GAP-18** | **P2** | Opportunity Mod | Admin | **Admin Opportunity Moderation UI Missing:** `PATCH /api/careers/admin/opportunities/:id/moderate` has no Admin UI. | Low |
| **GAP-19** | **P3** | Language Learning | Student | **Dedicated Language Learning & AI Practice Missing:** No dedicated module in Stitch or codebase. | High |
| **GAP-20** | **P3** | Visual / UX | Student/Company | **Minor Visual & Coming Soon Polish:** Gradient on `assessment/page.jsx:330`; missing `Coming Soon` office-hours/video pills in `student/messages` & `company/messages`; `company/profile/personal` static. | Low |
