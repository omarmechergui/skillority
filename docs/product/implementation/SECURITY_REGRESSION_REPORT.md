# Skillority — Security Regression Report

**Verification Date:** 2026-12-02  
**Baseline:** `main` @ `8a6cd33` + Phases 1–5 working-tree changes  
**Mode:** Read-only code & test verification

---

## 1. Confirmed Security Findings & Defects

| ID | Severity | File & Line | Actual Behavior | Expected Behavior | Recommended Correction |
|---|---|---|---|---|---|
| **VSEC-01** | **High** | `backend/src/middleware/auth.middleware.js:234` | `requireVerified` is defined and exported, **but never mounted on any route** (`learning.routes.js`, `wallet.routes.js`, `career.routes.js`, `course.routes.js`). Unverified accounts (`isVerified: false`) can access all protected features immediately after signup. | Unverified users must be blocked (`403 EMAIL_NOT_VERIFIED`) from protected learning, wallet, career, and authoring actions until verified. | Mount `requireVerified` after `requireAuth` on protected feature routes (leaving `/auth/*` and `/auth/onboarding/*` accessible as intended). |
| **VSEC-02** | **Medium** | `backend/src/services/assessment.service.js:154-227` | `submitFinalAssessment` checks `enrollment` and `score >= 80%`, **but does not verify `enrollment.progressPercent >= 100`** before issuing a `FINAL_ASSESSMENT` certificate. | Final Assessment & certificate issuance must require valid course completion (`progressPercent >= 100`) plus `>= 80%` score. | Enforce `if (enrollment.progressPercent < 100) throw new Error('COURSE_INCOMPLETE')` in `submitFinalAssessment`. |
| **VSEC-03** | **Medium** | `backend/src/controllers/admin.controller.js:41` vs `course.controller.js`, `instructor.controller.js` | `recordAuditEvent` is only called on `updateUserStatus`; Admin course moderation (`reviewDecision`), instructor invite/revoke, and opportunity moderation are **not** audited in `AuditLog`. | All sensitive Admin governance actions must write to `AuditLog`. | Call `recordAuditEvent` in `reviewDecision`, `inviteInstructor`, `revokeInstructor`, and `moderateOpportunity`. |
| **VSEC-04** | **Medium** | `frontend/src/lib/apiClient.js:103`, `frontend/src/lib/auth.js:16` | `localStorage.setItem('skillority_token')` was removed, but `localStorage.getItem('skillority_token')` read fallback remains for test compatibility, and `frontend/` has no `middleware.js` server guard. | Pure HttpOnly-cookie session in browser with `middleware.js` route guard. | Gate `localStorage` Bearer fallback behind test-only flag or remove after updating `frontend/tests/*.js` to cookie mocks. |
| **VSEC-05** | **Low** | `backend/src/services/assessment.service.js:330` | `submitLessonQuickTest` accepts any `questions.length > 0` without enforcing the 5-question rule. | Quick tests must enforce 5 questions (`questions.length === 5`). | Validate `questions.length === 5` in lesson save/quick-test scoring. |

---

## 2. Security Controls Verified Intact
- **Password Hashing & JWT (`auth.unit.test.js` 10/10 PASS):** bcrypt cost 12, 32+ char secret validation, `jti` uniqueness, refresh token SHA-256 hashing, atomic rotation, and reuse detection.
- **QUICK_TEST Answer Sanitization (`course.service.js:171-183`):** Answer keys and explanations are stripped for non-privileged users (`phase4_5.unit.test.js` PASS).
- **AuditLog Metadata Sanitization (`audit.service.js:3-14`):** Strips `password`, `passwordHash`, `token`, `tokenHash`, `accessToken`, `refreshToken`, `secret`.
- **Talent Discovery Privacy (`talent.service.js`):** Student `email` is strictly omitted from `searchTalentPool`, `getPublicTalentProfile`, and `getSavedCandidates`.
