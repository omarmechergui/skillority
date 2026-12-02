# Skillority — End-to-End Workflow Testing Report

**Audit Method:** Static code-flow tracing (`UI → API Client → Express Route → Middleware → Controller → Service → Prisma → MongoDB`) + safe non-destructive unit/contract execution (`auth.unit.test.js` 10/10 PASS, `api.contracts.test.js` 15/15 PASS) + `next build --webpack` (58/58 routes PASS). Live browser/DB mutations were **not** executed per read-only audit rules.

---

## Workflow Results Summary

| # | Workflow | Status | Passed Steps | Failed / Broken / Missing Steps |
|---|---|---|---|---|
| 1 | Public → Signup → Email Verification → Onboarding → Student Dashboard | **PARTIAL** | Landing, Sign Up (`POST /signup/student`), Student Onboarding (`POST /onboarding/student`), Dashboard | `auth/verify-email` is a `setTimeout` stub; `auth.controller.js:49` hardcodes `isVerified: true` |
| 2 | Student → Discover → Enroll → Learn → Quiz → Final Assessment → Certificate | **PARTIAL** | Discover, Enroll, Lesson Complete, Quiz Submit (+20 coins), Final Assessment, Certificate minting | Lesson lacks AI voice/media/5-Q test; Quiz defaults to `70%` (not `80%`); no PDF download / verify UI |
| 3 | Student → Wallet → Daily Reward (+5) → Mission (max +25) → Ch 6+ Unlock | **FULL** | `getWallet`, `claimDailyLogin` (+5), `claimDailyMission` (max +25/day), `claimAdReward`, atomic `unlockChapter` | None (fully enforced in `wallet.service.js` & `learning.service.js`) |
| 4 | Admin → Invite Instructor → Accept → Onboarding → Course → Submit → Approve → Publish | **PARTIAL** | Admin Invite API/UI, Onboarding, Create Course, Submit Review, Admin Approve | Missing public `/auth/accept-invitation` UI; Assessment Builder is `localStorage`/mock; `/instructor/assessments` 404 |
| 5 | Company → Profile → Opportunity → Applications → Candidate Evaluation | **PARTIAL** | Onboarding, Dashboard, Create/Close Opportunity, Applications Inbox/Detail, Evaluate, Interview, Offer, Kanban | `opportunities/[id]` & `edit` are static (`NO_API_CALLS`); `talent/**` pages are static mock UI |
| 6 | Admin → User Management → Course Moderation → Approve / Reject | **PARTIAL** | Dashboard, User Directory, Course Review Queue, Review Details, Decision Interface | `admin/users/[id]` & `manage` are static (`NO_API_CALLS`); `activity/**` & `reports` are static |
| 7 | Student ↔ Instructor / Company Communication | **PARTIAL** | Student 1-to-1 Messaging (`student/messages/page.jsx` ↔ `/api/messages/*`) | `company/messages` is static (`NO_API_CALLS`); Instructor has no messaging UI |
| 8 | Notifications & Settings | **PARTIAL** | Student Notifications (`student/notifications/page.jsx`), Profile fields (`PATCH /api/profiles/me`) | Instructor/Company/Admin notifications have `NO_API_CALLS`; Settings preferences/2FA/password tabs non-persistent |
