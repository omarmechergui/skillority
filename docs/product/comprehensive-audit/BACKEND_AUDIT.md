# Skillority — Complete Backend Audit

**Runtime:** Node.js ESM + Express `4.21.2` + Prisma `5.22.0` (MongoDB) + Zod `4.6.7`  
**Lint Check (`pnpm --filter backend lint`):** **PASS** (0 errors, 16 `no-unused-vars` warnings)

---

## 1. Architecture & Configuration

- **Entrypoint (`backend/src/server.js`):** Validates `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` at startup (`validateAuthConfig()`), listens on `PORT` (default `5000`), and implements `SIGTERM`/`SIGINT` graceful shutdown disconnecting Prisma.
- **Express App (`backend/src/app.js`):**
  - `app.set('trust proxy', 1)`, `helmet()`, `cors({ origin: CLIENT_ORIGIN, credentials: true })`, general `/api` rate limiter (`300 req / 15m`), `express.json({ limit: '2mb' })`, `cookieParser()`.
  - Health endpoint `GET /api/health` runs live `verifyDatabaseConnectivity()` (`ping: 1`).
  - Global error handler maps Prisma `P2023` (400 `INVALID_ID`), `P2025` (404 `NOT_FOUND`), `entity.parse.failed` (400 `INVALID_JSON`), and suppresses internal 500 details.

---

## 2. API Route Inventory & Consumption Summary (10 Route Modules)

| Module | Base Path | Endpoints | Auth & RBAC | Frontend Consumption |
|---|---|---:|---|---|
| `auth.routes.js` | `/api/auth` | 15 | Public + `authLimiter` (20/15m) + `requireRole('ADMIN')` for invites | Consumed except `GET/POST /instructors/invitation*` (no public accept-invite UI) |
| `profile.routes.js` | `/api/profiles` | 3 | `requireAuth` | Consumed by Student/Instructor/Company profiles & settings |
| `course.routes.js` | `/api/courses` | 13 | `optionalAuth` / `requireRole('INSTRUCTOR','ADMIN')` / `ADMIN` | Consumed; `updateCourseSchema` lacks `finalAssessment` |
| `learning.routes.js` | `/api/learning` | 4 | `requireRole('STUDENT')` | Fully consumed |
| `assessment.routes.js` | `/api/assessments` | 5 | `requireRole('STUDENT')` + public `/verify/:credentialId` | Consumed except `/verify/:credentialId` & `/claim-completion` |
| `wallet.routes.js` | `/api/wallet` | 7 | `requireRole('STUDENT')` + public `/packages` | Consumed except `/packages` |
| `career.routes.js` | `/api/careers` | 21 | Role-split (`STUDENT`, `COMPANY`, `ADMIN`) + Zod | Consumed except `PATCH /opportunities/:id` & `admin/opportunities/:id/moderate` |
| `community.routes.js` | `/api/community` | 5 | Public read, `requireAuth` write | Fully consumed |
| `messaging.routes.js` | `/api/messages` | 6 | `requireAuth` + participant ownership check | Consumed **only by Student**; unused by Company/Instructor/Admin |
| `admin.routes.js` | `/api/admin` | 4 | `requireRole('ADMIN')` | Consumed except `PATCH /users/:id/status` (UI is static) |

---

## 3. Backend Gaps & Business Logic Findings

1. **Missing Endpoints Required by Stitch:**
   - Email verification (`POST /api/auth/verify-email`, `POST /api/auth/resend-verification`).
   - Company Talent Discovery (`GET /api/careers/talent`), Saved Candidates (`GET/POST/DELETE`), Saved Opportunities (`GET/POST/DELETE`).
   - Admin User Detail (`GET /api/admin/users/:id`), Platform Audit Log (`GET /api/admin/activity`), Reports (`GET /api/admin/reports`).
   - User Settings persistence (notifications, language, password change).
   - Instructor `finalAssessment` update (`course.validators.js:13` omits `finalAssessment`).
2. **Threshold Bug (`backend/src/services/assessment.service.js:104,185`):** Chapter Quiz defaults to `quiz.passingScore || 70` and Final Assessment to `assessment.passingScore || 75` instead of the documented **80%** threshold.
3. **Oversized Service (`backend/src/services/career.service.js`):** `1,219` lines in a single file; should be split into `careerPath`, `opportunity`, `application`, and `recruitment` services.
4. **Unused Routes / Endpoints:** `GET /api/wallet/packages`, `GET /api/assessments/verify/:credentialId`, `PATCH /api/admin/users/:id/status`, `PATCH /api/careers/opportunities/:id`, `PATCH /api/careers/admin/opportunities/:id/moderate` are implemented on backend but have no active frontend caller.
