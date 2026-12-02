# Skillority — Database Validation Report

**Date:** 2026-12-02  
**Database:** `skillority_staging` (isolated MongoDB Atlas database)  
**Prisma Version:** `5.22.0`

## 1. Commands Executed
1. `pnpm --filter backend exec prisma validate` — **PASS** (`schema.prisma is valid`)
2. `pnpm --filter backend exec prisma generate` — **PASS** (Prisma Client v5.22.0 generated in 404ms)
3. `node --env-file=backend/.env.staging -e "... prisma db push --skip-generate"` — **PASS** (30 collections + indexes synced in `18.20s`)
4. `node --env-file=backend/.env.staging backend/prisma/seed.js` — **PASS** (`175.48s`)
5. `node --env-file=backend/.env.staging backend/prisma/validate-database.js` — **PASS** (`13.25s`, `Failures: 0`)

## 2. Seeded Collection Counts (`skillority_staging`)
- `user`: 625 (`STUDENT`: 500, `INSTRUCTOR`: 100, `COMPANY`: 20, `ADMIN`: 5)
- `profile`: 625
- `course`: 150 (`PUBLISHED`: 100, `APPROVED`: 10, `PENDING_REVIEW`: 12, `DRAFT`: 12, `REJECTED`: 6, `ARCHIVED`: 10)
- `chapter`: 999 (paid chapters 6+: 125; free chapters 0–5: 874)
- `lesson`: 2,491
- `enrollment`: 1,032
- `quizAttempt`: 10 | `assessmentAttempt`: 2 | `certificate`: 4
- `wallet`: 500 | `walletTransaction`: 3,550 (0 balance mismatches, 0 negative balances)
- `careerPath`: 13 | `studentCareerGoal`: 554
- `opportunity`: 39 | `application`: 119 (all 9 statuses covered) | `interview`: 55 | `offer`: 34 | `applicationTimeline`: 397
- `communityPost`: 31 | `comment`: 73 | `message`: 285 (104 conversations) | `notification`: 540 | `adminInvitation`: 2

## 3. Integrity Checks
- `0` duplicate emails, `0` duplicate course titles, `0` duplicate enrollments, `0` duplicate credential IDs.
- `0` orphaned records across all core collections.
- All seeded demo login credentials (`student.demo@skillority.app`, `instructor.demo@skillority.app`, `recruiter.demo@skillority.app`, `admin.demo@skillority.app`) verified against `bcrypt` hashes.
