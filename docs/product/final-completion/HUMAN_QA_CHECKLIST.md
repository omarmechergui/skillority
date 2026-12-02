# Skillority — Human QA & Staging Verification Checklist

**Date:** 2026-12-02  
**Baseline Commit:** `8a6cd334691cc4ec9fac59867a5a5e97faf8dde2` (uncommitted working-tree campaign changes preserved)  
**Environment Prerequisite:** Isolated staging MongoDB Atlas database (`DATABASE_URL` pointing to staging, **NOT** the shared `cluster0.rdjpu.mongodb.net/skillority` database) and configured `RESEND_API_KEY` + `EMAIL_FROM` in `backend/.env`.

---

## 1. Pre-QA Staging Setup (Required Before Running Live Checks)

1. Provision an isolated staging MongoDB database and set `DATABASE_URL` in `backend/.env`.
2. Configure `RESEND_API_KEY` and `EMAIL_FROM` in `backend/.env`.
3. Run `pnpm --filter backend exec prisma db push` against the isolated staging DB.
4. Start backend (`pnpm dev:backend`) and frontend (`pnpm dev:frontend`).

---

## 2. Authentication, Email Verification & Onboarding

- [ ] **Student Signup & Email Verification:** Register a new student account; verify redirect to `/auth/verify-email`, 6-digit code email delivery via Resend, resend cooldown/rate-limit, rejection of invalid/expired codes, and automatic upgrade from unverified (`requireVerified` returns 403 on protected endpoints prior to verification) to verified session.
- [ ] **Instructor Invitation Acceptance:** Admin creates an instructor invitation in `/admin/instructors`; open `/auth/accept-invitation?token=...` in an incognito browser; complete registration; verify token cannot be reused and `INSTRUCTOR_INVITED` + `INSTRUCTOR_INVITATION_ACCEPTED` appear in `/admin/activity/log`.
- [ ] **Role Onboarding Gates:** Confirm newly registered Student (`/onboarding/student`), Company (`/onboarding/company`), and Instructor (`/onboarding/instructor`) are redirected to their onboarding page until mandatory fields are saved.
- [ ] **Cookie-First Session Security:** Confirm `localStorage.getItem('skillority_token')` is neither written nor read in the browser, and HTTP-only cookies handle authenticated API requests and 401 refresh recovery.

---

## 3. Student Role End-to-End Flow

- [ ] **Dashboard & Discovery:** Navigate `/student/dashboard`, `/student/courses`, `/student/careers`, `/student/community`.
- [ ] **Freemium Course & Chapter Unlock:** Enroll in a course with >6 chapters; verify Chapters 0–5 (first 6 chapters) are free and Chapter 6+ requires SkillCoins unlock (`POST /learning/courses/:courseId/chapters/:chapterId/unlock`).
- [ ] **Lesson Quick Test (5-Question Rule):** Complete a `QUICK_TEST` lesson; verify exactly 5 questions are rendered and graded at an 80% threshold (`>= 4/5`).
- [ ] **Final Assessment & Certificate Gate:** Attempt `/student/courses/:id/assessment` before 100% completion and verify backend rejects with `COURSE_INCOMPLETE` (400); reach 100% lesson completion, pass final assessment (`>= 80%`), and verify credential URL at `/verify/:credentialId` in an incognito window.
- [ ] **SkillCoins Wallet & Daily Login:** Claim daily login and ad reward on `/student/wallet`; verify duplicate same-day claim is rejected (`400 ALREADY_CLAIMED`).
- [ ] **Settings & Privacy Persistence:** Update notification preferences and `Recruiter Talent Discovery` visibility on `/student/settings`; reload page and verify persisted values from `GET /profiles/me/settings`.

---

## 4. Instructor Role End-to-End Flow

- [ ] **Course Authoring:** Create course, add chapters, add lessons (`VIDEO`, `READING`, `QUICK_TEST` with exactly 5 questions), and edit final assessment (`/instructor/courses/:id/assessment/edit`).
- [ ] **Quick Test Validation:** Attempt to save a `QUICK_TEST` lesson with fewer or more than 5 questions and verify server rejection (`400`).
- [ ] **Submission & Student Progress:** Submit course for Admin accreditation (`/instructor/courses`), inspect `/instructor/students/:id/courses/:courseId`, and test `/instructor/settings` Workspace Preferences persistence across reload.

---

## 5. Company (Recruiter) Role End-to-End Flow

- [ ] **Opportunity Management:** Create, edit (`/company/opportunities/[id]/edit`), and close an opportunity.
- [ ] **Talent Discovery & Shortlisting:** Browse `/company/talent`, save/unsave candidates, view `/company/talent/saved`, evaluate candidates (`/company/talent/[id]/evaluate`), schedule interviews, and issue offers.
- [ ] **Company Settings Persistence:** Update company profile and Workspace Preferences on `/company/settings`; reload and verify persisted state.

---

## 6. Admin Role End-to-End Flow

- [ ] **Course Accreditation:** Approve/reject submitted course on `/admin/courses`; verify `COURSE_APPROVED` / `COURSE_REJECTED` logged in `/admin/activity/log`.
- [ ] **Opportunity Moderation:** Moderate an opportunity on `/admin/careers`; verify `OPPORTUNITY_MODERATED` logged in `/admin/activity/log`.
- [ ] **Instructor Governance:** Invite and revoke an instructor on `/admin/instructors`; verify `INSTRUCTOR_INVITED` and `INSTRUCTOR_REVOKED` logged and revoked instructor session is immediately invalidated.
- [ ] **Reports & System Settings:** Inspect `/admin/reports`, `/admin/activity`, and `/admin/settings`.

---

## 7. Known Honest Scope Boundaries

- **AI Voice / Speech:** Lesson/practice voice features use browser-native `window.speechSynthesis` only (no external cloud TTS/STT provider).
- **Email Provider:** Requires valid `RESEND_API_KEY` and `EMAIL_FROM` in staging/production; otherwise `email.service.js` intentionally short-circuits in dev mode.
