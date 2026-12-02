# Skillority — Database & Data Integrity Audit

**Schema File:** `backend/prisma/schema.prisma` (518 lines)  
**Provider:** MongoDB (`prisma validate` passed)  
**Models:** **25** models, **7** enums

---

## 1. Schema Inventory & Integrity Assessment

### Well-Designed Strengths
- **Financial Atomicity (`Wallet`, `WalletTransaction`):** `unlockChapterWithCoins` (`learning.service.js:137`), `submitChapterQuiz` (`assessment.service.js:107`), and wallet reward claims use `prisma.$transaction` with atomic `balance: { increment / decrement }` and ledger entries (`WalletTransaction`).
- **Uniqueness Constraints:**
  - `User.email` (`@unique`), `Profile.userId` (`@unique`), `Wallet.userId` (`@unique`), `Certificate.credentialId` (`@unique`).
  - `Enrollment`: `@@unique([userId, courseId])`.
  - `Application`: `@@unique([opportunityId, studentId])`.
  - `StudentCareerGoal`: `@@unique([studentId, careerPathId])`.
  - `Offer.applicationId` (`@unique`).
- **Indexes:** `Course([status, category])`, `Course([instructorId])`, `WalletTransaction([walletId, createdAt])`, `WalletTransaction([referenceId])`, `WalletTransaction([walletId, type, createdAt])`, `Message([conversationId, createdAt])`, `Notification([userId, createdAt])`, `RefreshToken([userId])`.

### Missing Models & Schema Gaps
1. **No `AuditLog` / `PlatformEvent` model:** Admin Activity Log & Event Details (`admin/activity/**`) cannot persist or query real audit events.
2. **No `SavedOpportunity` or `SavedCandidate` models:** Student Saved Opportunities and Company Saved Candidates have no database backing.
3. **No `EmailVerificationToken` model:** `User.isVerified` exists, but no verification token model exists and `auth.controller.js:49` sets `isVerified: true` at signup.
4. **No `UserSettings` / `NotificationPreference` model:** Notification toggles, language, and accessibility preferences cannot persist across sessions.
5. **No `CandidateEvaluation` history / `RecruiterNote` model:** `Application` stores a single `rating` and `internalNotes`, but standalone Talent Profile private notes (`Stitch #34`) have no model.

### Data Integrity & Cascade Risks
- **Orphaned Records Risk (`Message.senderId`, `Message.recipientId`):** `Message` has a relation to `sender` (`onDelete: Cascade`), but `recipientId` has **no** Prisma relation to `User`, so deleting a recipient leaves dangling `recipientId` references.
- **AssessmentAttempt Missing `Course` Relation:** `AssessmentAttempt.courseId` is an un-related `@db.ObjectId` (no `@relation` to `Course`), unlike `QuizAttempt` which relates to `Chapter`.
- **Non-Atomic Like Toggle (`community.service.js:83-101`):** `togglePostLike` reads `likedByIds`, mutates in JS, and updates without `$transaction`, risking lost updates under concurrent likes.
- **RefreshToken Accumulation:** `RefreshToken` rows are marked `revoked: true` on rotation/logout (`auth.controller.js:294,404`) but never pruned, causing unbounded collection growth.
- **Seed vs Production Separation:** `career.service.js:54-65` auto-seeds `INITIAL_CAREER_PATHS` on first `listCareerPaths()` call when count is `0`; `backend/prisma/seed.js` & `seed-data/*.js` are properly separated for dev/staging seeding.
