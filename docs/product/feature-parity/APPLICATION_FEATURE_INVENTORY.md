# Skillority — Application Feature Inventory

**Repository:** `C:\Users\USER\Desktop\skillority` (`main` @ `8a6cd334691cc4ec9fac59867a5a5e97faf8dde2`)  
**Stack:** Next.js 16.4.6 App Router (`frontend/`), Express.js (`backend/`), Prisma ORM + MongoDB (`backend/prisma/schema.prisma`)  
**Total Frontend Pages Audited:** **80** `page.jsx` files  
**Total Backend Route Modules:** **10** (`auth`, `profile`, `course`, `learning`, `assessment`, `wallet`, `career`, `community`, `messaging`, `admin`)  
**Total Prisma Models:** **18** (`User`, `Profile`, `PasswordResetToken`, `RefreshToken`, `AdminInvitation`, `Course`, `Chapter`, `Lesson`, `Enrollment`, `QuizAttempt`, `AssessmentAttempt`, `Certificate`, `Wallet`, `WalletTransaction`, `CareerPath`, `StudentCareerGoal`, `Opportunity`, `Application`, `Interview`, `Offer`, `ApplicationTimeline`, `CommunityPost`, `Comment`, `Message`, `Notification` — 25 models total)

> **Audit Standard:** A feature is classified as **Implemented** only when the full chain (`UI → Frontend API Client → Backend Route/Controller/Service → Prisma/MongoDB`) is wired and verified in source code. Pages with static arrays, `localStorage`-only persistence, or no API calls are explicitly flagged as **Static/Mock UI** or **Partial**.

---

## 1. Public, Authentication & Onboarding

| Feature | Frontend Evidence | Backend API Evidence | Database Model | Implementation Status |
|---|---|---|---|---|
| Public Landing Page | `frontend/src/app/page.jsx` | N/A (static marketing page) | N/A | Implemented |
| Sign In (Email/Password + JWT Cookies) | `frontend/src/app/(public)/auth/signin/page.jsx` | `POST /api/auth/login` (`auth.controller.js`) | `User`, `RefreshToken` | Implemented |
| Google OAuth Sign-In | `auth/signin/page.jsx:61-87` (disabled placeholder) | None | None | Placeholder (Disabled) |
| Student & Company Sign Up | `frontend/src/app/(public)/auth/signup/page.jsx` | `POST /api/auth/signup/student`, `POST /api/auth/signup/company` | `User`, `Profile`, `Wallet` | Implemented |
| Email Verification (6-digit OTP) | `frontend/src/app/(public)/auth/verify-email/page.jsx` (fake `setTimeout`, no API) | None (`auth.controller.js:49` sets `isVerified: true` at signup) | `User.isVerified` | **Not Implemented (Stub)** |
| Forgot Password & Reset Password | `auth/forgot-password/page.jsx`, `auth/reset-password/page.jsx` | `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` | `PasswordResetToken` | Implemented (token generated in DB; email transport depends on env) |
| Role Selection Page | `frontend/src/app/(onboarding)/onboarding/role/page.jsx` | None (client-side redirect only) | N/A | Partial (UI redirect; role chosen at signup) |
| Student / Company / Instructor Onboarding | `onboarding/student/page.jsx`, `onboarding/company/page.jsx`, `onboarding/instructor/page.jsx` | `POST /api/auth/onboarding/student`, `/company`, `/instructor` (`onboarding.controller.js`) | `Profile` | Implemented |
| Instructor Invitation (Admin Invite + Accept) | `admin/instructors/page.jsx` (invite form); **missing** public `/auth/accept-invitation` UI page | `POST /api/auth/admin/instructors/invite`, `GET /api/auth/instructors/invitation/:token`, `POST /api/auth/instructors/accept-invitation`, `PUT /api/auth/admin/instructors/:instructorId/revoke` | `AdminInvitation`, `User` | **Partial** (Backend full; public accept-invite UI page missing) |

---

## 2. Student Features

| Feature | Frontend Evidence | Backend API Evidence | Database Model | Implementation Status |
|---|---|---|---|---|
| Student Dashboard | `frontend/src/app/(student)/student/dashboard/page.jsx` | `coursesApi.getCourses`, `profileApi.getMyProfile`, `walletApi.getWallet` | `Course`, `Profile`, `Wallet` | Implemented |
| Learn Hub (Course Catalog & Search/Filter) | `frontend/src/app/(student)/student/learn/page.jsx` | `coursesApi.getCourses`, `learningApi.getMyEnrollments` | `Course`, `Enrollment` | Implemented |
| Course Details & Free Enrollment | `frontend/src/app/(student)/student/courses/[id]/page.jsx` | `coursesApi.getCourse`, `learningApi.enroll`, `learningApi.getMyEnrollments` | `Course`, `Chapter`, `Enrollment` | Implemented |
| Paid Chapter Unlock (Ch 6+ via Coins) | `student/courses/[id]/page.jsx` | `POST /api/learning/courses/:courseId/chapters/:chapterId/unlock` (`learning.service.js:104`) | `Enrollment.unlockedChapterIds`, `Wallet`, `WalletTransaction` | Implemented (atomic `$transaction`) |
| Chapter Details & Lesson Roadmap | `student/courses/[id]/chapters/[chapterId]/page.jsx` | `coursesApi.getCourse`, `learningApi.getMyEnrollments` | `Chapter`, `Lesson`, `Enrollment` | Implemented |
| Student Lesson Viewer (Text/Code/Callout/List + Complete) | `student/courses/[id]/chapters/[chapterId]/lessons/[lessonId]/page.jsx` | `POST /api/learning/courses/:courseId/lessons/:lessonId/complete` | `Lesson`, `Enrollment.completedLessonIds` | **Partial** (Missing AI voice/TTS, image/video media rendering, and 5-question quick test) |
| Chapter Quiz Runner & Coin Reward | `student/courses/[id]/chapters/[chapterId]/quiz/page.jsx` | `POST /api/assessments/quizzes/:chapterId/submit` (`assessment.service.js:57`) | `QuizAttempt`, `Wallet`, `WalletTransaction` | **Partial** (Defaults `passingScore || 70` instead of `80%`; no "Review Later" flag) |
| Final Assessment & Certificate Minting | `student/courses/[id]/assessment/page.jsx` | `POST /api/assessments/courses/:courseId/submit` (`assessment.service.js:154`) | `AssessmentAttempt`, `Certificate` | **Partial** (Defaults `passingScore || 75`; no PDF download or public verify page) |
| Learning Progress & Certificates List | `frontend/src/app/(student)/student/progress/page.jsx` | `learningApi.getMyEnrollments`, `assessmentApi.getMyCertificates` | `Enrollment`, `Certificate` | **Partial** (No quiz history table, no PDF download, no shareable verify link) |
| Coins Wallet, Daily Login (+5), Daily Missions (max +25), Reward Box | `frontend/src/app/(student)/student/wallet/page.jsx` | `GET /api/wallet`, `GET /api/wallet/missions`, `POST /api/wallet/claim-daily-login`, `POST /api/wallet/missions/:id/claim`, `POST /api/wallet/claim-ad-reward` | `Wallet`, `WalletTransaction` | Implemented |
| Career Opportunities & Apply | `student/careers/page.jsx`, `student/careers/[id]/page.jsx` | `GET /api/careers/opportunities`, `POST /api/careers/opportunities/:id/apply` | `Opportunity`, `Application` | Implemented |
| Saved Opportunities (Bookmarks) | `student/careers/page.jsx:42` (`useState([])` only) | None | None | **Not Persisted (In-memory state only)** |
| My Applications, Withdraw & Offer Response | `student/careers/applications/page.jsx` | `GET /api/careers/my-applications`, `POST /api/careers/applications/:id/withdraw`, `POST /api/careers/offers/:id/respond` | `Application`, `Interview`, `Offer`, `ApplicationTimeline` | **Partial** (Applications/Withdraw/Offer work; Saved Opportunities tab missing) |
| Career Paths & Goals (Extra) | `student/careers/paths/page.jsx`, `paths/[slug]/page.jsx`, `careers/dashboard/page.jsx` | `GET /api/careers/paths`, `GET/POST/DELETE /api/careers/goals`, `GET /api/careers/progress/:id` | `CareerPath`, `StudentCareerGoal` | Implemented (**Extra vs Stitch**) |
| Community Feed & Create Post | `student/community/page.jsx`, `student/community/create/page.jsx` | `GET/POST /api/community/posts`, `POST /posts/:id/like`, `POST /posts/:id/comments` | `CommunityPost`, `Comment` | Implemented (`Live Study Rooms` is `Coming Soon`) |
| Student 1-to-1 Messaging | `student/messages/page.jsx` | `GET/POST /api/messages/conversations`, `GET/POST /api/messages/conversations/:id` | `Message` | Implemented (No "New Conversation" composer for starting fresh chats) |
| Student Notifications | `student/notifications/page.jsx` | `GET /api/messaging/notifications`, `PATCH /read`, `PATCH /read-all` | `Notification` | Implemented |
| Student Profile & Settings | `student/profile/page.jsx`, `student/settings/page.jsx` | `GET/PATCH /api/profiles/me` | `Profile` | **Partial** (Profile fields save; notification/language/password/photo tabs are non-persistent) |

---

## 3. Instructor Features

| Feature | Frontend Evidence | Backend API Evidence | Database Model | Implementation Status |
|---|---|---|---|---|
| Instructor Dashboard | `frontend/src/app/(instructor)/instructor/dashboard/page.jsx` | `GET /api/courses/instructor/dashboard` | `Course`, `Enrollment` | Implemented |
| Instructor My Courses | `frontend/src/app/(instructor)/instructor/courses/page.jsx` | `GET /api/courses?instructorId=...` | `Course` | Implemented |
| Create Course | `frontend/src/app/(instructor)/instructor/courses/create/page.jsx` | `POST /api/courses` | `Course` | Implemented |
| Course Management Overview & Submit for Review | `frontend/src/app/(instructor)/instructor/courses/[id]/page.jsx` | `GET /api/courses/:id`, `POST /api/courses/:id/submit-review` | `Course` | Implemented |
| Course Curriculum Builder | `frontend/src/app/(instructor)/instructor/courses/[id]/curriculum/page.jsx` | `POST /api/courses/:id/chapters`, `POST /api/courses/chapters/:id/lessons` | `Chapter`, `Lesson` | **Partial** (Add works; chapter/lesson reorder, delete, and quiz authoring not wired) |
| Hybrid Lesson Builder (Edit) | `instructor/courses/[id]/lessons/[lessonId]/edit/page.jsx` | `PATCH /api/courses/lessons/:lessonId` | `Lesson` | **Partial** (Saves TEXT/CODE/CALLOUT; no AI Audio or 5-Q Quick Test block) |
| Create Lesson Page | `instructor/courses/[id]/lessons/create/page.jsx` | None (`NO_API_CALLS`) | `Lesson` | **Not Wired (Static UI)** |
| Lesson Preview Page | `instructor/courses/[id]/lessons/[lessonId]/preview/page.jsx` | None (`NO_API_CALLS`) | `Lesson` | **Not Wired (Static UI)** |
| Assessment Builder (Edit & Preview) | `instructor/courses/[id]/assessment/edit/page.jsx`, `.../preview/page.jsx` | None (`localStorage` / static only; `updateCourseSchema` lacks `finalAssessment`) | `Course.finalAssessment`, `Chapter.quiz` | **Not Implemented (Mock/Local State)** |
| Assessments Sidebar Nav Link | `navigationConfig.js:45` (`/instructor/assessments`) | N/A | N/A | **Broken Route (404)** |
| Student Directory & Detail | `instructor/students/page.jsx`, `students/directory/page.jsx`, `students/[id]/page.jsx` | `GET /api/courses/instructor/students`, `GET /api/courses/instructor/students/:studentId` | `Enrollment`, `User`, `Profile` | Implemented |
| Student Course Progress Matrix | `instructor/students/[id]/courses/[courseId]/page.jsx` | None (`NO_API_CALLS`) | `Enrollment` | **Not Wired (Static UI)** |
| Instructor Notifications | `instructor/notifications/page.jsx` | None (`NO_API_CALLS`, despite `messagingApi` existing) | `Notification` | **Not Wired (Static UI)** |
| Instructor Profile & Settings | `instructor/profile/page.jsx`, `instructor/settings/page.jsx` | `GET/PATCH /api/profiles/me` | `Profile` | **Partial** (Profile updates work; security/2FA/notifications/preferences tabs non-persistent) |

---

## 4. Company / Recruiter Features

| Feature | Frontend Evidence | Backend API Evidence | Database Model | Implementation Status |
|---|---|---|---|---|
| Company Dashboard | `frontend/src/app/(company)/company/dashboard/page.jsx` | `GET /api/careers/company/dashboard`, `GET /api/careers/opportunities`, `GET /api/careers/applications` | `Opportunity`, `Application` | Implemented |
| Company Opportunities List & Create & Close | `company/opportunities/page.jsx`, `opportunities/create/page.jsx` | `GET/POST /api/careers/opportunities`, `POST /api/careers/opportunities/:id/close` | `Opportunity` | Implemented |
| Opportunity Details & Edit | `company/opportunities/[id]/page.jsx`, `opportunities/[id]/edit/page.jsx` | `GET /api/careers/opportunities/:id`, `PATCH /api/careers/opportunities/:id` exist in backend, **not called by UI** | `Opportunity` | **Not Wired (Static UI)** |
| Applications Inbox & Detail (Evaluate/Interview/Offer) | `company/applications/page.jsx`, `company/applications/[id]/page.jsx` | `GET /api/careers/applications`, `GET /applications/:id`, `POST /evaluate`, `PATCH /status`, `POST /interviews`, `POST /offers` | `Application`, `Interview`, `Offer`, `ApplicationTimeline` | Implemented |
| Recruitment Pipeline (Kanban) | `company/pipeline/page.jsx` | `GET /api/careers/applications`, `PATCH /api/careers/applications/:id/status` | `Application` | Implemented |
| Talent Discovery, Saved Candidates, Candidate Profile & Evaluate | `company/talent/page.jsx`, `talent/saved/page.jsx`, `talent/[id]/page.jsx`, `talent/[id]/evaluate/page.jsx` | None (no backend talent search or saved candidates endpoints) | None for Saved Candidates | **Not Implemented (Static/Mock UI)** |
| Recruiter Messages & Notifications | `company/messages/page.jsx`, `company/notifications/page.jsx` | Backend `messagingApi` exists, **not wired in Company UI** | `Message`, `Notification` | **Not Wired (Static UI)** |
| Company Profile, Personal Profile & Settings | `company/profile/page.jsx`, `profile/personal/page.jsx`, `company/settings/page.jsx` | `GET/PATCH /api/profiles/me` (profile/personal & settings tabs partially non-persistent) | `Profile` | **Partial** |

---

## 5. Admin Features

| Feature | Frontend Evidence | Backend API Evidence | Database Model | Implementation Status |
|---|---|---|---|---|
| Admin Dashboard | `frontend/src/app/(admin)/admin/dashboard/page.jsx` | `GET /api/admin/stats`, `GET /api/admin/courses/reviews` | `User`, `Course`, `Enrollment`, `Wallet` | Implemented |
| User Management Directory | `frontend/src/app/(admin)/admin/users/page.jsx` | `GET /api/admin/users` | `User`, `Profile` | Implemented |
| User Details & Account Governance Actions | `admin/users/[id]/page.jsx`, `admin/users/[id]/manage/page.jsx` | `PATCH /api/admin/users/:id/status` exists in backend, **not wired in UI** | `User` | **Not Wired (Static UI)** |
| Invite Instructors | `frontend/src/app/(admin)/admin/instructors/page.jsx` | `POST /api/auth/admin/instructors/invite`, `GET /api/admin/users?role=INSTRUCTOR` | `AdminInvitation`, `User` | Implemented |
| Course Moderation Queue, Review Details & Decision | `admin/courses/reviews/page.jsx`, `reviews/[id]/page.jsx`, `reviews/[id]/decide/page.jsx` | `GET /api/admin/courses/reviews`, `GET /api/courses/:id`, `POST /api/courses/:id/review-decision` | `Course` | Implemented |
| Career Paths Admin (Extra) | `frontend/src/app/(admin)/admin/careers/page.jsx` | `GET/POST/PATCH/DELETE /api/careers/paths` | `CareerPath` | Implemented (**Extra vs Stitch**) |
| Platform Activity & Audit Log | `admin/activity/page.jsx`, `admin/activity/log/page.jsx` | None (no `AuditLog` model or endpoint) | None | **Not Implemented (Static UI)** |
| Reports & Analytics | `frontend/src/app/(admin)/admin/reports/page.jsx` | None (`NO_API_CALLS`) | None | **Not Implemented (Static UI)** |
| Admin Notifications | `frontend/src/app/(admin)/admin/notifications/page.jsx` | Backend `messagingApi` exists, **not wired in Admin UI** | `Notification` | **Not Wired (Static UI)** |
| Admin Profile & Settings | `admin/profile/page.jsx`, `admin/settings/page.jsx` | None (`NO_API_CALLS`) | `Profile` | **Not Implemented (Static UI)** |
