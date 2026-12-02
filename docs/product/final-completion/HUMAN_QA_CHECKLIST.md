# Skillority — Human QA & Staging Verification Checklist

**Date:** 2026-12-02  
**Baseline Commit:** `2b94089bc3fc2a6c6945d2ea1ca3a8bdd72539b8`  
**Canonical Staging Configuration:** `backend/.env.staging` targeting isolated database `skillority_staging` (enforced fail-closed by `backend/scripts/run-staging.mjs`). Never modify `backend/.env` (`skillority`) for staging QA.

---

## 1. Pre-QA Staging Setup (Canonical Fail-Closed Commands)

1. Verify `backend/.env.staging` points `DATABASE_URL` to `skillority_staging` (never `skillority`).
2. Configure `RESEND_API_KEY` and `EMAIL_FROM` in `backend/.env.staging` for live email testing.
3. Sync schema to staging: `pnpm --filter backend run staging:push`
4. Seed staging deterministically: `pnpm --filter backend run staging:seed`
5. Validate staging DB integrity: `pnpm --filter backend run staging:test:db`
6. Start staging backend: `pnpm --filter backend run staging:start`
7. Start frontend: `pnpm dev:frontend`

---

## 2. Authentication, Email Verification & Onboarding

- [ ] **Student Signup & Email Verification:** `BLOCKED BY EXTERNAL DEPENDENCY` (live inbox delivery requires `RESEND_API_KEY` + `EMAIL_FROM`). Automated E2E verified signup (`201`), `requireVerified` (`403`), invalid code (`400`), 60s `RESEND_COOLDOWN` (`429`), and `/auth/verify-email` 6-digit UI. **REQUIRES HUMAN SIGN-OFF** for live email delivery.
- [ ] **Instructor Invitation Acceptance:** `REQUIRES HUMAN SIGN-OFF` — Admin creates invitation in `/admin/instructors`, open `/auth/accept-invitation?token=...` in incognito, complete registration, verify single-use token and `AuditLog` entries.
- [ ] **Role Onboarding Gates:** `PASS (Automated Integration)` / `REQUIRES HUMAN SIGN-OFF` — Student/Company/Instructor onboarding unit suites (33/33 PASS); manual browser walkthrough pending.
- [x] **Cookie-First Session Security:** `PASS (Automated E2E)` — Verified `localStorage.getItem('skillority_token') === null` in live browser and HTTP-only cookie auth across all 4 portals.

---

## 3. Student Role End-to-End Flow

- [x] **Dashboard & Discovery:** `PASS (Automated E2E)` — Verified `/student/dashboard`, `/student/courses`, `/student/careers`, `/student/community`, `/student/messages`, `/student/wallet`, `/student/progress`.
- [ ] **Freemium Course & Chapter Unlock:** `PASS (Automated Integration & DB)` / `REQUIRES HUMAN SIGN-OFF` — DB integrity verified (Chapters 0–5 free, 6+ = 50 coins); manual UI unlock walkthrough pending.
- [ ] **Lesson Quick Test (5-Question Rule):** `PASS (Automated Unit & DB)` / `REQUIRES HUMAN SIGN-OFF` — Enforced 5 questions & 80% threshold server-side; manual UI quiz walkthrough pending.
- [x] **Final Assessment & Certificate Gate:** `PASS (Automated E2E)` — Verified `COURSE_INCOMPLETE` (`400`) on incomplete course and `404` / clean UI on `/verify/FORGED-CRED-9999`. (`REQUIRES HUMAN SIGN-OFF` for full 100% completion -> pass -> certificate print flow).
- [ ] **SkillCoins Wallet & Daily Login:** `PASS (Automated Contract)` / `REQUIRES HUMAN SIGN-OFF` — Manual UI daily login & ad reward claim walkthrough pending.
- [x] **Settings & Privacy Persistence:** `PASS (Automated E2E)` — Saved notification preferences on `/student/settings` and reloaded against live `skillority_staging`.

---

## 4. Instructor Role End-to-End Flow

- [x] **Dashboard, Courses, Assessments & Students:** `PASS (Automated E2E)` — Navigated `/instructor/dashboard`, `/instructor/courses`, `/instructor/assessments`, `/instructor/students`.
- [ ] **Course & 5-Question Quick Test Authoring:** `PASS (Automated Unit)` / `REQUIRES HUMAN SIGN-OFF` — Server validation enforced (`validateQuickTestContent`); manual UI authoring walkthrough pending.
- [x] **Instructor Settings Persistence:** `PASS (Automated E2E)` — Saved Workspace Preferences on `/instructor/settings` and reloaded.

---

## 5. Company (Recruiter) Role End-to-End Flow

- [x] **Opportunities, Applications, Pipeline, Talent & Messages:** `PASS (Automated E2E)` — Navigated `/company/opportunities`, `/company/applications`, `/company/pipeline`, `/company/talent`, `/company/talent/saved`, `/company/messages`.
- [ ] **Opportunity CRUD, Candidate Evaluation & Offers:** `PASS (Automated Integration)` / `REQUIRES HUMAN SIGN-OFF` — 18/18 career integration tests pass; manual UI offer/interview walkthrough pending.
- [x] **Company Settings Persistence:** `PASS (Automated E2E)` — Saved Workspace Preferences on `/company/settings` and reloaded.

---

## 6. Admin Role End-to-End Flow

- [x] **Admin Portal & Audit Logs:** `PASS (Automated E2E)` — Navigated `/admin/dashboard`, `/admin/users`, `/admin/instructors`, `/admin/courses/reviews`, `/admin/careers`, `/admin/activity`, `/admin/activity/log`, `/admin/reports`, `/admin/settings`.
- [ ] **Live Moderation & Revocation Actions:** `PASS (Automated Unit)` / `REQUIRES HUMAN SIGN-OFF` — `AuditLog` events (`COURSE_APPROVED`, `COURSE_REJECTED`, `INSTRUCTOR_INVITED`, `INSTRUCTOR_REVOKED`, `OPPORTUNITY_MODERATED`) verified; manual UI moderation walkthrough pending.

---

## 7. Known Honest Scope Boundaries & Sign-Off

- **AI Voice / Speech:** Uses browser-native `window.speechSynthesis` only.
- **Email Provider:** `RESEND_API_KEY` and `EMAIL_FROM` must be configured for live email delivery.
- **Human Sign-Off:** **PENDING** (automated Playwright E2E is not a substitute for human exploratory QA).
