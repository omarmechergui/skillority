# Skillority — End-to-End Workflow Parity Report

**Baseline:** Git `main` @ `8a6cd33` | **Stitch Project:** `18071031776430288694`

This report evaluates complete end-to-end user journeys (`UI → Frontend Logic → API → Backend Service → Database → UI Reflection`) against the Stitch designs and Skillority core product rules.

---

## Workflow 1: Public Visitor → Registration → Email Verification → Onboarding → Student Dashboard

- **Expected Flow (Stitch):** Public Landing (#47) → Sign Up (#52) → Email Verification 6-digit OTP (#5) → Role Selection (#31) → Student Onboarding (#38) → Student Dashboard (#37).
- **Actual Application Flow:** `page.jsx` → `auth/signup/page.jsx` (`POST /api/auth/signup/student`) → **skips Email Verification & Role Selection** → `onboarding/student/page.jsx` (`POST /api/auth/onboarding/student`) → `student/dashboard/page.jsx`.
- **Missing / Broken Steps:**
  1. `auth/verify-email/page.jsx` is a disconnected `setTimeout` stub; `auth.controller.js:49` hardcodes `isVerified: true` at signup.
  2. `onboarding/role/page.jsx` is bypassed because role is selected via tabs on `/auth/signup`.
- **Authorization & Backend Dependencies:** `POST /api/auth/signup/student`, `POST /api/auth/onboarding/student`, JWT HttpOnly cookies (`accessToken`, `refreshToken`).
- **Status:** **PARTIAL** (Core registration & onboarding work; email verification is non-functional).

---

## Workflow 2: Student → Course Discovery → Enrollment → Learning → Quiz → Final Assessment → Certificate

- **Expected Flow (Stitch):** Learn Hub (#42) → Course Details (#9) → Enroll Free (Ch 0–5) → Chapter Details (#48) → Lesson Viewer (#62: text, AI voice, media, code, 5-Q quick test) → Chapter Quiz (#1: 80% pass) → Final Assessment (#64) → Verified PDF Certificate & Public Link → Learning Progress (#10).
- **Actual Application Flow:** `student/learn` → `student/courses/[id]` (`POST /api/learning/enroll/:id`) → `chapters/[chapterId]` → `lessons/[lessonId]` (`POST .../complete`) → `quiz` (`POST /api/assessments/quizzes/:chapterId/submit`) → `assessment` (`POST /api/assessments/courses/:courseId/submit`) → `student/progress`.
- **Missing / Broken Steps & Rule Deviations:**
  1. **Lesson Viewer (`lessons/[lessonId]/page.jsx`):** Missing AI voice/TTS support, image/video rendering, and the 5-question quick test inside lessons.
  2. **Chapter Quiz (`assessment.service.js:104`):** Passing threshold defaults to `quiz.passingScore || 70` instead of the documented **80%** rule.
  3. **Final Assessment (`assessment.service.js:185`):** Passing threshold defaults to `assessment.passingScore || 75`.
  4. **Certificates:** `Certificate` records are minted in MongoDB with `SKL-ASSESS-*` / `SKL-COMPL-*` credential IDs, and `GET /api/assessments/verify/:credentialId` exists, **but** there is no PDF download button, no public verification UI page, and `student/progress/page.jsx` lacks a quiz earnings table.
- **Status:** **PARTIAL** (Database persistence works end-to-end; lesson richness, 80% threshold, and certificate download/verify UI have gaps).

---

## Workflow 3: Student → Wallet → Daily Reward → Mission → Coin Transaction → Paid Chapter Unlock

- **Expected Flow (Stitch):** Coins Wallet (#61) → Claim Daily Login (+5 Coins) → Complete & Claim Daily Study Missions (max +25 Coins/day) → Open Rewarded Learning Box → View Transaction Ledger → Course Details (#9) → Unlock Chapter 6+ with Coins.
- **Actual Application Flow:** `student/wallet/page.jsx` calls `walletApi.getWallet()`, `claimDailyLogin()` (+5), `getDailyMissions()`, `claimDailyMission()` (5/10/10 = max 25/day), `initiateAdSession()` + `claimAdReward()`, and `student/courses/[id]/page.jsx` calls `learningApi.unlockChapter()` which atomically deducts coins and appends `chapterId` to `Enrollment.unlockedChapterIds` inside `prisma.$transaction`.
- **Verification Evidence:** `backend/src/services/wallet.service.js:15-40`, `backend/src/services/learning.service.js:104-170`, `student/wallet/page.jsx`.
- **Status:** **FULL** (All business rules—+5 daily, max +25 missions, Ch 0–5 free, Ch 6+ paid, atomic ledger—are enforced and wired).

---

## Workflow 4: Instructor Invitation → Onboarding → Course Creation → Submission → Admin Approval → Publication

- **Expected Flow (Stitch + Rules):** Admin invites Instructor (Rule: Admin invitation only) → Instructor accepts invite → Instructor Onboarding (#25) → Create Course (#45) → Curriculum Builder (#66) → Hybrid Lesson Builder (#39) & Preview (#74) → Assessment Builder (#43) & Preview (#72) → Submit for Review (#75) → Admin Course Review (#54, #11, #46) → Published to Students.
- **Actual Application Flow:** `admin/instructors/page.jsx` sends invite (`POST /api/auth/admin/instructors/invite`) → **missing public `/auth/accept-invitation` UI page** → `onboarding/instructor` → `instructor/courses/create` → `curriculum` → `lessons/[lessonId]/edit` → `courses/[id]` (`POST /api/courses/:id/submit-review`) → `admin/courses/reviews/[id]/decide` (`POST /api/courses/:id/review-decision` sets `APPROVED`).
- **Missing / Broken Steps:**
  1. **No public Accept Invitation UI page** (backend `GET/POST /api/auth/instructors/...` exists, but no frontend route consumes it).
  2. **Assessment Builder (`assessment/edit/page.jsx`) is local-only/mock** and `updateCourseSchema` does not accept `finalAssessment`.
  3. **Lesson Create, Lesson Preview, and Assessment Preview pages** have `NO_API_CALLS`.
  4. **Sidebar link `/instructor/assessments`** in `navigationConfig.js:45` leads to a **404**.
  5. **Admin approval sets `APPROVED`** rather than `PUBLISHED` (though `course.service.js:32` treats both `PUBLISHED` and `APPROVED` as public).
- **Status:** **PARTIAL** (Core course creation → review → approval works; invitation accept UI and assessment authoring are broken).

---

## Workflow 5: Company Registration → Company Profile → Opportunity Publishing → Applications → Candidate Evaluation

- **Expected Flow (Stitch):** Company Sign Up (#52) → Company Onboarding (#20) → Company Dashboard (#8) → Create Opportunity (#59) → Edit Opportunity (#6) → Applications Inbox (#58) → Application Details (#28) → Candidate Evaluation (#57) → Recruitment Pipeline (#63) → Talent Discovery (#29) & Saved Candidates (#15).
- **Actual Application Flow:** `auth/signup` (Company tab) → `onboarding/company` → `company/dashboard` → `company/opportunities/create` → `company/applications` → `company/applications/[id]` (evaluate, status, schedule interview, send offer) → `company/pipeline`.
- **Missing / Broken Steps:**
  1. `company/opportunities/[id]` and `[id]/edit` are static UI (`NO_API_CALLS`) even though `PATCH /api/careers/opportunities/:id` exists.
  2. `company/talent`, `talent/saved`, `talent/[id]`, and `talent/[id]/evaluate` are all static UI with no backend talent search or saved candidates API.
- **Status:** **PARTIAL** (Core posting, inbox, evaluation, interviews, offers, and Kanban pipeline work; opportunity editing and talent discovery are disconnected).

---

## Workflow 6: Admin → User Management → Course Moderation → Approval / Rejection

- **Expected Flow (Stitch):** Admin Dashboard (#22) → User Directory (#7) → User Details (#13) → User Status Actions (#35) → Course Review Queue (#54) → Review Details (#11) → Decision Interface (#46) → Activity Log (#60, #27) & Reports (#65).
- **Actual Application Flow:** `admin/dashboard` → `admin/users` (list/search works) → `admin/courses/reviews` → `reviews/[id]` → `reviews/[id]/decide` (works end-to-end).
- **Missing / Broken Steps:**
  1. `admin/users/[id]` and `admin/users/[id]/manage` are static UI (`NO_API_CALLS`) even though `PATCH /api/admin/users/:id/status` exists in backend.
  2. `admin/activity`, `admin/activity/log`, `admin/reports`, `admin/profile`, `admin/settings` are all static UI with no backend endpoints.
- **Status:** **PARTIAL** (Course moderation is FULL; user status governance UI, audit logs, and reports are disconnected).

---

## Workflow 7: Student ↔ Instructor / Company Communication

- **Expected Flow (Stitch):** Student 1-to-1 Chat (#44) ↔ Recruiter Messages (#68) & One-to-One Candidate Chat (#16) / Instructor Student Profile Chat (#41).
- **Actual Application Flow:** `student/messages/page.jsx` is wired to `GET/POST /api/messages/conversations`, **but** `company/messages/page.jsx` has `NO_API_CALLS` (static mock data) and Instructor has no messaging page at all.
- **Status:** **PARTIAL / BROKEN** (One-sided: Student inbox works against DB, Company inbox is mock, Instructor has no chat UI).

---

## Workflow 8: Notifications and Account Settings

- **Expected Flow (Stitch):** Role-specific Notifications (#53, #24, #51, #49) and Account Settings (#21, #32, #26, #12, #33).
- **Actual Application Flow:**
  1. **Notifications:** Only `student/notifications/page.jsx` is wired to `messagingApi`. `instructor/notifications`, `company/notifications`, and `admin/notifications` all have `NO_API_CALLS` (static UI).
  2. **Settings:** Student, Instructor, and Company settings only persist `Profile` fields via `PATCH /api/profiles/me`; notification toggles, language/accessibility preferences, password change, and 2FA/sessions are non-persistent UI. `admin/settings/page.jsx` has `NO_API_CALLS`.
- **Status:** **PARTIAL** (Only Student Notifications and Profile-field updates are persistent).
