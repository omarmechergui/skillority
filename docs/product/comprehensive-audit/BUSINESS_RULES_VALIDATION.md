# Skillority — Business Rules Validation

**Audit Date:** 2026-12-02  
**Scope:** Comparison of established Skillority product rules against Stitch designs and actual codebase.

| Rule Domain | Documented Product Rule | Stitch Design | Actual Implementation | Validation Status |
|---|---|---|---|---|
| **Course Hierarchy** | `Course → Chapters → Lessons → Chapter Quiz → Final Assessment` (no Module layer) | Strictly 5-tier taxonomy (`Stitch #11, #66, #75`) | `schema.prisma` (`Course`, `Chapter`, `Lesson`, `Chapter.quiz`, `Course.finalAssessment`) — no Module layer | **PASS** (structure); **PARTIAL** (assessment authoring UI is mock) |
| **Free vs Paid Chapters** | Chapters 0–5 free; Chapter 6+ requires Coins; backend enforces | Matches (`Stitch #9, #11, #48`) | `course.service.js:149`, `learning.service.js:13-14,75,116` enforce `order <= 5` free & atomic `$transaction` Coin deduction for Ch 6+ | **PASS** |
| **Lesson Structure** | Explanation, AI voice support, example/code/result, video/image, 5-Q quick test, 80% pass | Matches (`Stitch #39, #62, #74`) | `lessons/[lessonId]/page.jsx` supports text, code, callout, list; **missing** AI voice, image/video media, and 5-Q quick test | **FAIL (PARTIAL)** |
| **Quiz Passing Threshold** | **80%** passing threshold | Matches (`Stitch #1, #64, #74`) | `assessment.service.js:104` defaults Chapter Quiz to `70%` (`quiz.passingScore \|\| 70`) and line `185` defaults Final Assessment to `75%` | **FAIL** |
| **Course Publishing** | Instructor creates → Draft & Preview → Submit for Admin review → Admin approval before publication | Matches (`Stitch #45, #46, #54, #75`) | Create, Submit (`PENDING_REVIEW`), and Admin Approve (`APPROVED`) work; Lesson/Assessment Previews are static (`NO_API_CALLS`) | **PARTIAL** |
| **Certificates** | Completion requirements, final assessment success, secure credential, public verification | Matches (`Stitch #10, #64`) | `Certificate` minted with 96-bit `credentialId`, `GET /api/assessments/verify/:credentialId` exists; **missing** PDF download & public verify UI | **PARTIAL** |
| **Coin Economy** | Daily reward `+5` Coins; Missions max `+25` Coins; Packs: `5=1DT, 25=2DT, 50=4DT, 100=7DT`; internal utility only (no ranking/payout/escrow) | Matches (`Stitch #61`) | `wallet.service.js:8-40` exact match (`DAILY_LOGIN_REWARD = 5`, `MAX_DAILY_MISSION_COINS = 25`, exact `COIN_PACKAGES`); no ranking/payout/escrow | **PASS** (backend); packs have no UI purchase flow |
| **Roles & Instructor Invite** | 4 roles (`STUDENT`, `INSTRUCTOR`, `COMPANY`, `ADMIN`); Instructor is Admin-invitation only | 4 roles present; Stitch lacks Instructor Invite UI | `Role` enum + `requireRole` enforced; Admin invite works, but public `/auth/accept-invitation` UI page is missing | **PARTIAL** |
