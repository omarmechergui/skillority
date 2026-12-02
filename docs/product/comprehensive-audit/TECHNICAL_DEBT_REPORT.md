# Skillority — Technical Debt & Architecture Review

---

## 1. Architectural Strengths
- Clean separation of Express routes → validators → controllers → services → Prisma, and Next.js App Router route groups (`(public)`, `(onboarding)`, `(student)`, `(instructor)`, `(company)`, `(admin)`).
- Consistent Clear Horizon Tailwind tokens and reusable UI primitives (`frontend/src/components/ui/*`).

## 2. Confirmed Technical Debt Items

1. **Monolithic Backend Service (`backend/src/services/career.service.js` — 1,219 lines):** Combines Career Paths, Student Goals, Opportunities, Applications, Interviews, Offers, Company Dashboard, and Admin Moderation in one file. Should be split into domain-focused services without changing API routes.
2. **Half-Wired Frontend Modules (26 Static Pages):** 26 pages were scaffolded with UI/mock data (`NO_API_CALLS`) and never connected, even when backend endpoints already exist (`messagingApi`, `PATCH /opportunities/:id`, `PATCH /admin/users/:id/status`).
3. **Broken Navigation Route:** `frontend/src/components/layout/navigationConfig.js:45` references `/instructor/assessments` which does not exist.
4. **Missing Next.js Error/Loading Boundaries:** Zero `error.jsx`, `global-error.jsx`, `loading.jsx`, or `not-found.jsx` files in `frontend/src/app/`.
5. **Dual Token Storage (`localStorage` + Cookies):** `apiClient.js` & `auth.js` duplicate session state in `localStorage` (`skillority_token`, `skillority_user`) alongside HttpOnly cookies.
6. **ESLint Warnings (49 total):** 33 `react-hooks/set-state-in-effect` warnings in `frontend/` and 16 `no-unused-vars` warnings in `backend/`.
7. **ESM Warning in `frontend/tests/api.contracts.test.js`:** `frontend/package.json` lacks `"type": "module"`, causing Node to emit `MODULE_TYPELESS_PACKAGE_JSON` warnings when running contract tests directly.
