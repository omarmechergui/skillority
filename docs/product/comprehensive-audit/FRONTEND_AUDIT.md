# Skillority — Complete Frontend Audit

**Framework:** Next.js `16.4.6` (App Router, JS/JSX), React `19.3.1`, Tailwind CSS `3.4.17`  
**Build Check (`pnpm build:frontend`):** **PASS** (58 static + 24 dynamic routes compiled in 7.6s, 0 errors)  
**Lint Check (`pnpm --filter frontend lint`):** **PASS** (0 errors, 33 `react-hooks/set-state-in-effect` warnings)

---

## 1. Architecture & Routing

- **App Router Structure:** `80` `page.jsx` files organized cleanly into 5 route groups: `(public)`, `(onboarding)`, `(student)`, `(instructor)`, `(company)`, `(admin)`, plus root `app/page.jsx` and `app/api/health/route.js`.
- **Layouts & Guards:**
  - Role layouts (`(student)/layout.jsx`, `(instructor)/layout.jsx`, `(company)/layout.jsx`, `(admin)/layout.jsx`, `(onboarding)/layout.jsx`) wrap children in `AuthGuard` (`frontend/src/components/auth/AuthGuard.jsx`).
  - `OnboardingGuard` (`frontend/src/components/auth/OnboardingGuard.jsx`) prevents wrong-role onboarding access and redirects completed users to their dashboard.
  - **Missing Next.js Conventions:** **Zero** `error.jsx`, `global-error.jsx`, `loading.jsx`, `not-found.jsx`, or `middleware.js` files exist under `frontend/src/app`. All auth enforcement is client-side (`useEffect`), causing brief loading states on protected routes before redirect.
- **API Client (`frontend/src/lib/apiClient.js`):** Centralized `fetch` wrapper with `credentials: 'include'`, `Authorization: Bearer <token>` from `localStorage`, and single-flight mutex 401 refresh (`getOrRefreshAccessToken`).
- **Security Headers (`frontend/next.config.js:13-50`):** Sets `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy` (`'unsafe-eval'` removed in production).

---

## 2. API Wiring vs Static/Mock Pages (80 Pages Audited)

- **Wired to Real Backend APIs:** **52 pages** (`65.0%`) make real API calls via `@/lib/api/*` or `@/lib/apiClient`.
- **Static / Mock / Unwired (`NO_API_CALLS` or `localStorage`):** **26 pages** (`32.5%`) — excluding 2 intentionally static marketing/redirect pages (`app/page.jsx`, `onboarding/role/page.jsx`):
  - **Public/Auth (1):** `auth/verify-email/page.jsx` (fake `setTimeout` stub).
  - **Instructor (6):** `assessment/edit/page.jsx` (`localStorage` + hardcoded array), `assessment/preview/page.jsx`, `lessons/create/page.jsx`, `lessons/[lessonId]/preview/page.jsx`, `students/[id]/courses/[courseId]/page.jsx`, `notifications/page.jsx`.
  - **Company (9):** `messages/page.jsx`, `notifications/page.jsx`, `opportunities/[id]/page.jsx`, `opportunities/[id]/edit/page.jsx`, `profile/personal/page.jsx`, `talent/page.jsx`, `talent/saved/page.jsx`, `talent/[id]/page.jsx`, `talent/[id]/evaluate/page.jsx`.
  - **Admin (8):** `activity/page.jsx`, `activity/log/page.jsx`, `notifications/page.jsx`, `profile/page.jsx`, `reports/page.jsx`, `settings/page.jsx`, `users/[id]/page.jsx`, `users/[id]/manage/page.jsx`.
  - **Broken Route (404):** `navigationConfig.js:45` links Instructor `Assessments` to `/instructor/assessments`, which has **no `page.jsx`**.

---

## 3. Frontend Quality & Code Observations

- **Oversized Page Components:** Several pages exceed 400–600 lines with inline subviews and state: `student/community/page.jsx` (601 lines), `student/settings/page.jsx` (577), `student/wallet/page.jsx` (548), `student/careers/applications/page.jsx` (483), `DashboardShell.jsx` (463), `student/messages/page.jsx` (446).
- **Non-Persistent UI Controls:** `student/careers/page.jsx:42` stores Saved Opportunities in `useState([])` (lost on reload). Notification/language/2FA/password tabs in `student/settings`, `instructor/settings`, and `company/settings` update local state only.
- **React 19 Lint Warnings:** 33 `react-hooks/set-state-in-effect` warnings from synchronous `setLoading(true)` inside `load*()` functions called directly in `useEffect`.
