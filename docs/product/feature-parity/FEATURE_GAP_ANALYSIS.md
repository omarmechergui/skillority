# Skillority — Prioritized Feature Gap Analysis (P0–P3)

**Baseline:** Git `main` @ `8a6cd33` | **Stitch Project:** `18071031776430288694`  
**Audit Only:** No code changes have been made.

---

## Priority Definitions
- **P0 — Critical:** Blocks a core user journey or creates a serious functional/security/business-rule issue.
- **P1 — High:** Essential product feature is missing or incomplete.
- **P2 — Medium:** Important UX or workflow gap.
- **P3 — Low:** Cosmetic, minor interaction, or polish.

---

## P0 — Critical Gaps

### GAP-01: Instructor Assessment & Chapter Quiz Authoring Is Mock / Non-Persistent
- **Stitch Spec:** `Instructor Assessment Builder` (#43) and `Instructor Assessment Preview` (#72) allow creating/editing Chapter Quizzes and Final Assessments and saving them to the course.
- **Current App:** `frontend/src/app/(instructor)/instructor/courses/[id]/assessment/edit/page.jsx` uses hardcoded React state + `localStorage` (`NO_API_CALLS`). `backend/src/validators/course.validators.js:13` (`updateCourseSchema`) omits `finalAssessment`, so instructors cannot persist Final Assessments via API. Additionally, `navigationConfig.js:45` links `/instructor/assessments` which returns **404**.
- **Why It Matters:** Instructors cannot author real Chapter Quizzes or Final Assessments in the UI, breaking the 5-tier course creation pipeline.
- **Likely Files:** `backend/src/validators/course.validators.js`, `backend/src/services/course.service.js`, `frontend/src/app/(instructor)/instructor/courses/[id]/assessment/edit/page.jsx`, `.../preview/page.jsx`, `frontend/src/components/layout/navigationConfig.js`.
- **Dependencies:** Course Curriculum Builder, Student Quiz & Final Assessment.

### GAP-02: Chapter Quiz & Final Assessment Passing Thresholds Do Not Match 80% Rule
- **Stitch Spec & Product Rule:** Lesson 5-question quick test and Chapter Quizzes require an **80% passing threshold** (Stitch #1, #64, #74).
- **Current App:** `backend/src/services/assessment.service.js:104` defaults Chapter Quiz passing score to `quiz.passingScore || 70`, and line `185` defaults Final Assessment to `assessment.passingScore || 75`.
- **Why It Matters:** Violates core Skillority pedagogical rule (80% threshold) and awards Coins/Certificates below the required mastery bar.
- **Likely Files:** `backend/src/services/assessment.service.js`.
- **Dependencies:** Seeded quiz/assessment data, Student Quiz & Final Assessment UI.

### GAP-03: Public Instructor Invitation Acceptance UI Page Is Missing
- **Stitch Spec & Product Rule:** Instructor access is strictly Admin-invitation only.
- **Current App:** Admin can send invites (`admin/instructors/page.jsx` → `POST /api/auth/admin/instructors/invite`), and backend has `GET /api/auth/instructors/invitation/:token` + `POST /api/auth/instructors/accept-invitation`, **but there is no frontend page** (e.g. `/auth/accept-invitation`) to consume the token and set a password.
- **Why It Matters:** Invited instructors cannot complete registration through the web UI.
- **Likely Files:** New `frontend/src/app/(public)/auth/accept-invitation/page.jsx`, `frontend/src/lib/apiClient.js`.
- **Dependencies:** Admin Instructor Invitations, Instructor Onboarding.

---

## P1 — High Priority Gaps

### GAP-04: Email Verification Flow Is a Non-Functional Stub
- **Stitch Spec:** `Email Verification` (#5) verifies a 6-digit OTP code before onboarding.
- **Current App:** `frontend/src/app/(public)/auth/verify-email/page.jsx` uses a fake `setTimeout` (`NO_API_CALLS`), while `backend/src/controllers/auth.controller.js:49,135` sets `isVerified: true` immediately on signup.
- **Why It Matters:** Unverified email addresses are accepted without verification; `verify-email` UI gives false confirmation.
- **Likely Files:** `backend/prisma/schema.prisma`, `backend/src/controllers/auth.controller.js`, `backend/src/routes/auth.routes.js`, `frontend/src/app/(public)/auth/verify-email/page.jsx`.
- **Dependencies:** Email delivery service (SMTP/Resend/etc.).

### GAP-05: Student Lesson Viewer & Hybrid Lesson Builder Missing AI Voice, Media & 5-Q Quick Test
- **Stitch Spec & Product Rule:** Lessons must include explanation, **AI voice support**, example/code/result, **video or image**, and a **five-question quick test** (`Student Lesson Viewer` #62, `Instructor Hybrid Lesson Builder` #39, `Instructor Lesson Preview` #74).
- **Current App:** `lessons/[lessonId]/page.jsx` only renders `TEXT`, `CODE`, `CALLOUT`, `LIST` blocks and a decorative video placeholder; it has **no AI voice/TTS player**, no image/video asset rendering, and **no 5-question quick test**. `lessons/create/page.jsx` and `lessons/[lessonId]/preview/page.jsx` also have `NO_API_CALLS`.
- **Why It Matters:** Core lesson format rule is only ~50% implemented.
- **Likely Files:** `frontend/src/app/(student)/student/courses/[id]/chapters/[chapterId]/lessons/[lessonId]/page.jsx`, `frontend/src/app/(instructor)/instructor/courses/[id]/lessons/**`.
- **Dependencies:** Lesson content JSON schema, TTS/Web Speech or audio storage.

### GAP-06: Company Talent Discovery, Saved Candidates & Candidate Profile Are Static UI
- **Stitch Spec:** `Company Talent Discovery` (#29), `Saved Candidates` (#15), `Student Talent Profile (Recruiter View)` (#34), and standalone `Candidate Evaluation` (#57).
- **Current App:** `company/talent/page.jsx`, `talent/saved/page.jsx`, `talent/[id]/page.jsx`, and `talent/[id]/evaluate/page.jsx` all have `NO_API_CALLS` and render hardcoded mock candidates. No `SavedCandidate` model or talent search API exists.
- **Why It Matters:** Recruiters cannot search real Skillority students or bookmark/save candidates.
- **Likely Files:** `backend/prisma/schema.prisma`, `backend/src/routes/career.routes.js`, `backend/src/services/career.service.js`, `frontend/src/app/(company)/company/talent/**`.
- **Dependencies:** Student Profile public visibility settings.

### GAP-07: Company, Instructor & Admin Messaging and Notifications Are Disconnected
- **Stitch Spec:** `Recruiter Messages` (#68), `One-to-One Candidate Chat` (#16), `Recruiter Notifications` (#51), `Instructor Notifications` (#24), `Admin Notifications` (#49).
- **Current App:** Backend `messaging.routes.js` (`GET/POST /api/messages/conversations`, `GET/PATCH /api/messages/notifications`) is fully implemented, **but** only Student pages call it. `company/messages`, `company/notifications`, `instructor/notifications`, and `admin/notifications` all have `NO_API_CALLS`.
- **Why It Matters:** Recruiters cannot actually reply to candidates, and Instructors/Admins/Companies see fake static notifications.
- **Likely Files:** `company/messages/page.jsx`, `company/notifications/page.jsx`, `instructor/notifications/page.jsx`, `admin/notifications/page.jsx`.
- **Dependencies:** `frontend/src/lib/api/messaging.js`.

### GAP-08: Company Edit Opportunity & Detail Pages Are Static UI
- **Stitch Spec:** `Opportunity Details & Applicant Overview` (#36) and `Edit Opportunity` (#6).
- **Current App:** Backend `GET /api/careers/opportunities/:id` and `PATCH /api/careers/opportunities/:id` exist, **but** `company/opportunities/[id]/page.jsx` and `[id]/edit/page.jsx` have `NO_API_CALLS`.
- **Why It Matters:** Companies cannot edit published opportunities after creation.
- **Likely Files:** `frontend/src/app/(company)/company/opportunities/[id]/page.jsx`, `.../edit/page.jsx`.
- **Dependencies:** `frontend/src/lib/api/careers.js`.

### GAP-09: Admin User Governance Actions Page Is Disconnected
- **Stitch Spec:** `User Details & Account Overview` (#13) and `User Account Management & Status Actions` (#35).
- **Current App:** Backend `PATCH /api/admin/users/:id/status` exists (and increments `tokenVersion` to revoke sessions), **but** `admin/users/[id]/page.jsx` and `admin/users/[id]/manage/page.jsx` have `NO_API_CALLS`.
- **Why It Matters:** Admins cannot suspend/activate users from the UI.
- **Likely Files:** `frontend/src/app/(admin)/admin/users/[id]/page.jsx`, `.../manage/page.jsx`, `backend/src/routes/admin.routes.js` (add `GET /api/admin/users/:id`).
- **Dependencies:** `frontend/src/lib/api/admin.js`.

### GAP-10: Certificate PDF Download & Public Verification UI Missing
- **Stitch Spec:** `Final Assessment` (#64) and `Learning Progress` (#10) provide `Download Verified PDF Certificate` and `Copy Shareable Link`.
- **Current App:** Backend `GET /api/assessments/verify/:credentialId` exists (`assessment.service.js:274`), **but** there is no frontend verification page (`/verify/[credentialId]`) and no PDF generation/download on `assessment/page.jsx` or `progress/page.jsx`.
- **Why It Matters:** Earned certificates cannot be downloaded as PDFs or visually verified via shareable link.
- **Likely Files:** `frontend/src/app/(student)/student/progress/page.jsx`, `.../assessment/page.jsx`, new `frontend/src/app/(public)/verify/[credentialId]/page.jsx`.
- **Dependencies:** Client-side or server-side PDF generator.

---

## P2 — Medium Priority Gaps

| ID | Gap Summary | Affected Role | Key Files |
|---|---|---|---|
| **GAP-11** | **Saved Opportunities not persisted:** `student/careers/page.jsx` uses in-memory `useState([])`; `careers/applications/page.jsx` has no Saved tab. | Student | `schema.prisma`, `career.routes.js`, `student/careers/**` |
| **GAP-12** | **Settings tabs non-persistent:** Notification preferences, language/accessibility, password change, and 2FA/sessions on Student/Instructor/Company/Admin settings are local-only state; `admin/settings` and `admin/profile` have `NO_API_CALLS`. | All | `student/settings`, `instructor/settings`, `company/settings`, `admin/settings`, `admin/profile` |
| **GAP-13** | **Admin Activity Log & Reports/Analytics are static UI:** `admin/activity`, `admin/activity/log`, and `admin/reports` have `NO_API_CALLS` and no `AuditLog` Prisma model. | Admin | `schema.prisma`, `admin.routes.js`, `admin/activity/**`, `admin/reports/page.jsx` |
| **GAP-14** | **Curriculum Builder missing reorder/delete/quiz-edit wiring & Course Progress Matrix static:** `curriculum/page.jsx` only adds chapters/lessons; `instructor/students/[id]/courses/[courseId]/page.jsx` is static. | Instructor | `instructor/courses/[id]/curriculum/page.jsx`, `instructor/students/[id]/courses/[courseId]/page.jsx` |
| **GAP-15** | **Student Profile missing Add Project & Talent Card download; Student Chat missing "New Conversation":** `student/profile/page.jsx`, `student/messages/page.jsx`. | Student | `student/profile/page.jsx`, `student/messages/page.jsx`, `profile.service.js` |

---

## P3 — Low Priority Gaps

| ID | Gap Summary | Affected Role | Key Files |
|---|---|---|---|
| **GAP-16** | **Recruiter Personal Profile & Settings split:** `company/profile/personal/page.jsx` has `NO_API_CALLS`; Stitch #12 (`Recruiter Account Settings`) is merged into `company/settings`. | Company | `company/profile/personal/page.jsx`, `company/settings/page.jsx` |
| **GAP-17** | **Role Selection screen redundant:** `onboarding/role/page.jsx` is a client redirect only because role is selected at `/auth/signup`. | Public | `onboarding/role/page.jsx` |
| **GAP-18** | **Minor Visual Polish:** `assessment/page.jsx:330` uses a dark gradient on the certificate card instead of Clear Horizon's flat surface; `messages/page.jsx` lacks the `1-on-1 Office Hours Coming Soon` pill. | Student/Company | `assessment/page.jsx`, `student/messages/page.jsx` |
