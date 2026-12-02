# Skillority — Feature Parity Matrix (Stitch vs Implemented Application)

**Baseline:** Git `main` @ `8a6cd33` | **Stitch Project:** `18071031776430288694` (`76` screens)  
**Definitions:**
- **FULL:** Design and actual functional implementation (`UI → Frontend → API → Service → DB`) match.
- **PARTIAL:** Some parts exist, but the complete feature or workflow is incomplete.
- **MISSING:** Designed in Stitch, but not implemented (or only static/mock UI with no backend wiring).
- **EXTRA:** Implemented in the application without a corresponding Stitch screen.
- **NOT VERIFIABLE:** Insufficient evidence or access.

---

## 1. Public & Authentication (7 Stitch + 1 Extra)

| # | Stitch Screen | Role | Feature | Stitch | Frontend | Backend API | Database | Functional Test | Parity Status | Evidence | Priority |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `Skillority — Public Landing Page` | Public | Marketing Landing Page | Present | Implemented | N/A | N/A | Verified (Static) | **FULL** | `frontend/src/app/page.jsx` | Low |
| 2 | `Skillority — Sign In` | Public | Email/Password Login & JWT Cookies | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `auth/signin/page.jsx`, `POST /api/auth/login` (`auth.controller.js`) | Critical |
| 3 | `Skillority — Sign Up` | Public | Student & Company Registration | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `auth/signup/page.jsx`, `POST /api/auth/signup/student`, `/company` | Critical |
| 4 | `Skillority — Forgot Password` | Public | Request Password Reset | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `auth/forgot-password/page.jsx`, `POST /api/auth/forgot-password`, `PasswordResetToken` | High |
| 5 | `Skillority — Password Reset` | Public | Reset Password with Token | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `auth/reset-password/page.jsx`, `POST /api/auth/reset-password` | High |
| 6 | `Skillority — Email Verification` | Public | 6-Digit Email OTP Verification | Present | Partial (Stub) | Missing | Partial (`isVerified`) | Failed (Stub) | **MISSING** | `auth/verify-email/page.jsx` (`setTimeout`), `auth.controller.js:49` (`isVerified: true`) | High |
| 7 | `Skillority — Role Selection` | Public | Post-Signup Role Selection | Present | Partial | N/A | N/A | Verified (Code) | **PARTIAL** | `onboarding/role/page.jsx` (client redirect; role already set at signup) | Low |
| E1 | *No Stitch Screen* | Public/Admin | Instructor Invite Acceptance Flow | Missing | Missing (Accept UI) | Implemented | Supported | Verified (Code) | **EXTRA** | `GET /api/auth/instructors/invitation/:token`, `POST /api/auth/instructors/accept-invitation`, `AdminInvitation` | Critical |

---

## 2. Student (19 Stitch + 3 Extra)

| # | Stitch Screen | Role | Feature | Stitch | Frontend | Backend API | Database | Functional Test | Parity Status | Evidence | Priority |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 8 | `Skillority — Student Onboarding` | Student | Student Profile Onboarding | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `onboarding/student/page.jsx`, `POST /api/auth/onboarding/student` | High |
| 9 | `Skillority — Student Dashboard` | Student | Student Home Dashboard | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `student/dashboard/page.jsx`, `coursesApi`, `profileApi`, `walletApi` | High |
| 10 | `Skillority — Learn Hub` | Student | Course Catalog, Search & Filters | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `student/learn/page.jsx`, `GET /api/courses`, `GET /api/learning/my-courses` | Critical |
| 11 | `Skillority — Course Details` | Student | Syllabus, Enroll, Ch 0–5 Free, Ch 6+ Unlock | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `student/courses/[id]/page.jsx`, `POST /api/learning/enroll/:id`, `.../unlock` | Critical |
| 12 | `Skillority — Chapter Details` | Student | Chapter Objectives & Lesson Roadmap | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `student/courses/[id]/chapters/[chapterId]/page.jsx` | High |
| 13 | `Skillority — Student Lesson Viewer` | Student | Lesson Content, AI Voice, Media, 5-Q Check | Present | Partial | Partial | Supported | Verified (Code) | **PARTIAL** | `lessons/[lessonId]/page.jsx` (missing AI audio/TTS, image/video, 5-Q quick test) | High |
| 14 | `Skillority — Chapter Quiz` | Student | Chapter Quiz Runner & Coin Reward | Present | Implemented | Implemented | Supported | Verified (Code) | **PARTIAL** | `quiz/page.jsx`, `assessment.service.js:104` (defaults `70%` vs `80%` rule; no Review Later) | Critical |
| 15 | `Skillority — Final Assessment` | Student | Final Exam & Certificate Minting | Present | Implemented | Implemented | Supported | Verified (Code) | **PARTIAL** | `assessment/page.jsx`, `assessment.service.js:185` (`75%` default; no PDF download/verify UI) | Critical |
| 16 | `Skillority — Learning Progress` | Student | Progress Analytics & Certificates | Present | Partial | Implemented | Supported | Verified (Code) | **PARTIAL** | `student/progress/page.jsx` (no quiz history table, no PDF download, no share link) | High |
| 17 | `Skillority — Coins Wallet` | Student | Wallet, Daily +5, Missions max +25, Ledger | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `student/wallet/page.jsx`, `wallet.service.js` | Critical |
| 18 | `Skillority — Student Career Opportunities` | Student | Job/Internship Discovery & Filters | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `student/careers/page.jsx`, `GET /api/careers/opportunities` | High |
| 19 | `Skillority — Opportunity Details & Application` | Student | Job Detail & Application Submission | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `student/careers/[id]/page.jsx`, `POST /api/careers/opportunities/:id/apply` | High |
| 20 | `Skillority — My Applications & Saved Opportunities` | Student | Application Tracking, Withdraw, Offers & Saved | Present | Partial | Partial | Partial | Verified (Code) | **PARTIAL** | `student/careers/applications/page.jsx` (Saved Opportunities in-memory only; no Saved tab) | Medium |
| 21 | `Skillority — Community Feed` | Student | Posts, Likes, Comments, Categories | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `student/community/page.jsx`, `community.routes.js` | Medium |
| 22 | `Skillority — Create Community Post` | Student | Create Community Discussion | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `student/community/create/page.jsx`, `POST /api/community/posts` | Medium |
| 23 | `Skillority — One-to-One Student Chat` | Student | 1-to-1 Messaging Inbox & Thread | Present | Partial | Implemented | Supported | Verified (Code) | **PARTIAL** | `student/messages/page.jsx`, `messaging.routes.js` (missing New Chat & role filter tabs) | Medium |
| 24 | `Skillority — Notifications` | Student | Student Notification Center | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `student/notifications/page.jsx`, `messaging.routes.js` | Medium |
| 25 | `Skillority — Student Profile` | Student | Student Portfolio & Profile View | Present | Partial | Implemented | Supported | Verified (Code) | **PARTIAL** | `student/profile/page.jsx` (missing Add Project, Talent Card PDF, Share) | Medium |
| 26 | `Skillority — Student Settings` | Student | Account, Language, Notifications, Security | Present | Partial | Partial | Partial | Verified (Code) | **PARTIAL** | `student/settings/page.jsx` (only Profile saves; notification/language/password tabs local-only) | Medium |
| E2 | *No Stitch Screen* | Student | Career Paths & Goals Roadmap | Missing | Implemented | Implemented | Supported | Verified (Code) | **EXTRA** | `student/careers/paths/**`, `careers/dashboard/page.jsx`, `CareerPath`, `StudentCareerGoal` | Low |
| E3 | *No Stitch Screen* | Student | Coin Packages Pricing Endpoint | Missing | Missing | Implemented | N/A | Verified (Code) | **EXTRA** | `GET /api/wallet/packages` (`wallet.service.js:8-13`) | Low |
| E4 | *No Stitch Screen* | Public/Student | Certificate Verification API | Missing | Missing | Implemented | Supported | Verified (Code) | **EXTRA** | `GET /api/assessments/verify/:credentialId` (`assessment.service.js:274`) | Medium |

---

## 3. Instructor (17 Stitch)

| # | Stitch Screen | Role | Feature | Stitch | Frontend | Backend API | Database | Functional Test | Parity Status | Evidence | Priority |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 27 | `Skillority — Instructor Onboarding` | Instructor | Instructor Profile Setup | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `onboarding/instructor/page.jsx`, `POST /api/auth/onboarding/instructor` | High |
| 28 | `Skillority — Instructor Dashboard` | Instructor | Instructor Hub & Metrics | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `instructor/dashboard/page.jsx`, `GET /api/courses/instructor/dashboard` | High |
| 29 | `Skillority — Instructor My Courses` | Instructor | Course List & Status Filters | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `instructor/courses/page.jsx`, `GET /api/courses` | High |
| 30 | `Skillority — Instructor Create Course` | Instructor | Create Draft Course | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `instructor/courses/create/page.jsx`, `POST /api/courses` | Critical |
| 31 | `Skillority — Instructor Course Management Overview` | Instructor | Course Overview & Submit for Review | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `instructor/courses/[id]/page.jsx`, `POST /api/courses/:id/submit-review` | Critical |
| 32 | `Skillority — Course Curriculum Builder` | Instructor | 5-Tier Curriculum Tree & Chapter/Lesson Add | Present | Partial | Implemented | Supported | Verified (Code) | **PARTIAL** | `instructor/courses/[id]/curriculum/page.jsx` (add works; reorder/delete/quiz edit not wired) | High |
| 33 | `Skillority — Instructor Hybrid Lesson Builder` | Instructor | Hybrid Lesson Block Editor | Present | Partial | Implemented | Supported | Verified (Code) | **PARTIAL** | `lessons/[lessonId]/edit/page.jsx` (TEXT/CODE/CALLOUT work; missing AI Audio, Image, 5-Q Test) | High |
| 34 | `Skillority — Instructor Lesson Preview` | Instructor | Preview Lesson as Student | Present | Static UI | N/A | N/A | Failed (Static) | **MISSING** | `lessons/[lessonId]/preview/page.jsx` (`NO_API_CALLS`) | Medium |
| 35 | `Skillority — Instructor Assessment Builder` | Instructor | Quiz & Final Assessment Authoring | Present | Mock (`localStorage`) | Missing (`finalAssessment` not in validator) | Supported | Failed (Mock) | **MISSING** | `assessment/edit/page.jsx`, `course.validators.js:13`, `/instructor/assessments` 404 | Critical |
| 36 | `Skillority — Instructor Assessment Preview` | Instructor | Preview Assessment | Present | Static UI | N/A | N/A | Failed (Static) | **MISSING** | `assessment/preview/page.jsx` (`NO_API_CALLS`) | Medium |
| 37 | `Skillority — Instructor Student Management Dashboard` | Instructor | Cohort Overview & Enrollments | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `instructor/students/page.jsx`, `GET /api/courses/instructor/students` | Medium |
| 38 | `Skillority — Instructor Student Directory` | Instructor | Enrolled Students Table | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `instructor/students/directory/page.jsx`, `GET /api/courses/instructor/students` | Medium |
| 39 | `Skillority — Instructor Student Profile & Learning Progress` | Instructor | Individual Learner Timeline & Notes | Present | Partial | Partial | Partial | Verified (Code) | **PARTIAL** | `instructor/students/[id]/page.jsx` (progress loads; diagnostic notes not persisted) | Medium |
| 40 | `Skillority — Instructor Student Course Progress` | Instructor | Per-Course Cohort Matrix | Present | Static UI | Missing | Supported | Failed (Static) | **MISSING** | `instructor/students/[id]/courses/[courseId]/page.jsx` (`NO_API_CALLS`) | Low |
| 41 | `Skillority — Instructor Notifications` | Instructor | Instructor Notification Feed | Present | Static UI | Implemented (unused) | Supported | Failed (Static) | **MISSING** | `instructor/notifications/page.jsx` (`NO_API_CALLS`; `messagingApi` exists) | Medium |
| 42 | `Skillority — Instructor My Profile` | Instructor | Educator Public/Personal Profile | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `instructor/profile/page.jsx`, `GET /api/profiles/me` | Medium |
| 43 | `Skillority — Instructor Settings` | Instructor | Instructor Account & Security Settings | Present | Partial | Partial | Partial | Verified (Code) | **PARTIAL** | `instructor/settings/page.jsx` (profile saves; 2FA/sessions/notifications non-persistent) | Medium |

---

## 4. Company / Recruiter (20 Stitch)

| # | Stitch Screen | Role | Feature | Stitch | Frontend | Backend API | Database | Functional Test | Parity Status | Evidence | Priority |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 44 | `Skillority — Company Onboarding` | Company | Company Workspace Setup | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `onboarding/company/page.jsx`, `POST /api/auth/onboarding/company` | High |
| 45 | `Skillority — Company Dashboard` | Company | Recruiter Dashboard & KPIs | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `company/dashboard/page.jsx`, `GET /api/careers/company/dashboard` | High |
| 46 | `Skillority — Company Opportunities Dashboard` | Company | Manage Job/Internship Listings | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `company/opportunities/page.jsx`, `careerApi.getOpportunities`, `closeOpportunity` | High |
| 47 | `Skillority — Create Opportunity` | Company | Publish New Opportunity | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `company/opportunities/create/page.jsx`, `POST /api/careers/opportunities` | High |
| 48 | `Skillority — Opportunity Details & Applicant Overview` | Company | Opportunity Detail & Funnel | Present | Static UI | Implemented (unused) | Supported | Failed (Static) | **MISSING** | `company/opportunities/[id]/page.jsx` (`NO_API_CALLS`) | Medium |
| 49 | `Skillority — Edit Opportunity` | Company | Edit Existing Opportunity | Present | Static UI | Implemented (unused) | Supported | Failed (Static) | **MISSING** | `company/opportunities/[id]/edit/page.jsx` (`NO_API_CALLS`; `PATCH` exists) | High |
| 50 | `Skillority — Company Applications Inbox` | Company | Applications Table & Filters | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `company/applications/page.jsx`, `GET /api/careers/applications` | High |
| 51 | `Skillority — Application Details` | Company | Dossier, Evaluate, Interview, Offer | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `company/applications/[id]/page.jsx`, `career.routes.js:95-103` | High |
| 52 | `Skillority — Recruitment Pipeline` | Company | Kanban Pipeline & Stage Moves | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `company/pipeline/page.jsx`, `PATCH /api/careers/applications/:id/status` | High |
| 53 | `Skillority — Candidate Evaluation` | Company | Structured Evaluation Rubric | Present | Partial | Implemented | Supported | Verified (Code) | **PARTIAL** | Works in `applications/[id]/page.jsx`; standalone `company/talent/[id]/evaluate/page.jsx` is static | Medium |
| 54 | `Skillority — Company Talent Discovery` | Company | Searchable Student Talent Pool | Present | Static UI | Missing | Partial | Failed (Static) | **MISSING** | `company/talent/page.jsx` (`NO_API_CALLS`) | High |
| 55 | `Skillority — Saved Candidates` | Company | Shortlisted / Saved Talent Pool | Present | Static UI | Missing | Missing | Failed (Static) | **MISSING** | `company/talent/saved/page.jsx` (`NO_API_CALLS`) | Medium |
| 56 | `Skillority — Student Talent Profile (Recruiter View)` | Company | Candidate Portfolio & Notes | Present | Static UI | Missing | Partial | Failed (Static) | **MISSING** | `company/talent/[id]/page.jsx` (`NO_API_CALLS`) | Medium |
| 57 | `Skillority — Recruiter Messages` | Company | Recruiter Messaging Inbox | Present | Static UI | Implemented (unused) | Supported | Failed (Static) | **MISSING** | `company/messages/page.jsx` (`NO_API_CALLS`; `messagingApi` exists) | High |
| 58 | `Skillority — One-to-One Candidate Chat` | Company | 1-to-1 Candidate Chat Thread | Present | Missing | Implemented (unused) | Supported | Failed (Missing) | **MISSING** | No dedicated route; `company/messages/page.jsx` is static | Medium |
| 59 | `Skillority — Recruiter Notifications` | Company | Recruiter Notification Feed | Present | Static UI | Implemented (unused) | Supported | Failed (Static) | **MISSING** | `company/notifications/page.jsx` (`NO_API_CALLS`; `messagingApi` exists) | Medium |
| 60 | `Skillority — Company Public Profile` | Company | Company Public Profile | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `company/profile/page.jsx`, `GET /api/profiles/me` | Medium |
| 61 | `Skillority — Recruiter Personal Profile` | Company | Recruiter Individual Profile | Present | Static UI | Partial | Supported | Failed (Static) | **MISSING** | `company/profile/personal/page.jsx` (`NO_API_CALLS`) | Low |
| 62 | `Skillority — Company Settings` | Company | Organization & Account Settings | Present | Partial | Partial | Partial | Verified (Code) | **PARTIAL** | `company/settings/page.jsx` (profile saves; 2FA/notifications/sessions non-persistent) | Medium |
| 63 | `Skillority — Recruiter Account Settings` | Company | Personal Recruiter Settings | Present | Missing | Missing | Missing | Failed (Missing) | **MISSING** | No dedicated route (merged into `company/settings`) | Low |

---

## 5. Admin (13 Stitch + 3 Extra)

| # | Stitch Screen | Role | Feature | Stitch | Frontend | Backend API | Database | Functional Test | Parity Status | Evidence | Priority |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 64 | `Skillority — Admin Dashboard` | Admin | Platform Overview & Stats | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `admin/dashboard/page.jsx`, `GET /api/admin/stats` | High |
| 65 | `Skillority — User Management Directory` | Admin | Searchable User Directory | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `admin/users/page.jsx`, `GET /api/admin/users` | High |
| 66 | `Skillority — User Details & Account Overview` | Admin | User Dossier & Activity | Present | Static UI | Missing | Partial | Failed (Static) | **MISSING** | `admin/users/[id]/page.jsx` (`NO_API_CALLS`) | Medium |
| 67 | `Skillority — User Account Management & Status Actions` | Admin | Suspend / Activate / Role Governance | Present | Static UI | Implemented (unused) | Supported | Failed (Static) | **MISSING** | `admin/users/[id]/manage/page.jsx` (`NO_API_CALLS`; `PATCH /api/admin/users/:id/status` exists) | High |
| 68 | `Skillority — Course Review Dashboard` | Admin | Course Moderation Queue | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `admin/courses/reviews/page.jsx`, `GET /api/admin/courses/reviews` | Critical |
| 69 | `Skillority — Course Review Details` | Admin | Course Syllabus Inspection | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `admin/courses/reviews/[id]/page.jsx`, `GET /api/courses/:id` | Critical |
| 70 | `Skillority — Approval / Rejection Decision Interface` | Admin | Approve / Reject Course | Present | Implemented | Implemented | Supported | Verified (Code) | **FULL** | `admin/courses/reviews/[id]/decide/page.jsx`, `POST /api/courses/:id/review-decision` | Critical |
| 71 | `Skillority — Platform Activity Dashboard` | Admin | Activity Stream & Influx Trends | Present | Static UI | Missing | Missing | Failed (Static) | **MISSING** | `admin/activity/page.jsx` (`NO_API_CALLS`; no `AuditLog` model) | Medium |
| 72 | `Skillority — Activity Log & Event Details` | Admin | Audit Log & Event Dossier | Present | Static UI | Missing | Missing | Failed (Static) | **MISSING** | `admin/activity/log/page.jsx` (`NO_API_CALLS`; no `AuditLog` model) | Medium |
| 73 | `Skillority — Reports & Analytics` | Admin | Multi-Domain Platform Analytics | Present | Static UI | Missing | Supported | Failed (Static) | **MISSING** | `admin/reports/page.jsx` (`NO_API_CALLS`) | Medium |
| 74 | `Skillority — Admin Notifications` | Admin | Admin Notification Center | Present | Static UI | Implemented (unused) | Supported | Failed (Static) | **MISSING** | `admin/notifications/page.jsx` (`NO_API_CALLS`; `messagingApi` exists) | Medium |
| 75 | `Skillority — Admin Personal Profile` | Admin | Admin Profile & Session Info | Present | Static UI | Partial | Supported | Failed (Static) | **MISSING** | `admin/profile/page.jsx` (`NO_API_CALLS`) | Low |
| 76 | `Skillority — Admin Account Settings` | Admin | Admin Preferences & Security | Present | Static UI | Missing | Missing | Failed (Static) | **MISSING** | `admin/settings/page.jsx` (`NO_API_CALLS`) | Low |
| E5 | *No Stitch Screen* | Admin | Invite Instructors Management UI | Missing | Implemented | Implemented | Supported | Verified (Code) | **EXTRA** | `admin/instructors/page.jsx`, `POST /api/auth/admin/instructors/invite` | Critical |
| E6 | *No Stitch Screen* | Admin | Career Paths Admin CRUD | Missing | Implemented | Implemented | Supported | Verified (Code) | **EXTRA** | `admin/careers/page.jsx`, `POST/PATCH/DELETE /api/careers/paths` | Low |
| E7 | *No Stitch Screen* | Admin | Opportunity Moderation API | Missing | Missing | Implemented | Supported | Verified (Code) | **EXTRA** | `PATCH /api/careers/admin/opportunities/:id/moderate` | Low |
