# SKILLORITY — Dependency Upgrade Report

**Upgrade Date:** 2026-11-28
**Verdict:** **UPDATED WITH DEFERRED MAJOR UPGRADES**

---

## 1. Successfully Upgraded Packages

| Workspace | Package | Previous | New Version | Category | Notes |
|---|---|---|---|---|---|
| `frontend` | `lucide-react` | `1.72.0` | `1.82.0` | Category A (Minor) | Safe icon library update |
| `frontend` | `postcss` | `8.5.32` | `8.5.34` | Category A (Patch) | Safe patch update |
| `frontend` | `autoprefixer` | `10.6.2` | `10.7.0` | Category A (Minor) | Safe minor update |
| `frontend` | `eslint` | `8.57.1` | `9.39.5` | Category B (Major) | Migrated to `eslint.config.mjs` |
| `frontend` | `eslint-config-next` | `14.2.35` | `16.4.6` | Category B (Major) | Aligned with `next@16.4.6`; resolved `glob` & `minimatch` advisories |
| `backend` | `zod` | `3.25.76` | `4.6.7` | Category B (Major) | Migrated validators; resolved High advisory `1243066` |
| `backend` | `bcryptjs` | `2.4.3` | `3.0.3` | Category B (Major) | Verified with `auth.unit.test.js` |
| `backend` | `dotenv` | `16.6.1` | `18.0.10` | Category B (Major) | Verified with server & `test:db` |
| `backend` | `express-rate-limit` | `7.5.1` | `8.7.5` | Category B (Major) | Verified with API regression tests |
| `backend` | `eslint` | `8.57.1` | `9.39.5` | Category B (Major) | Migrated to `eslint.config.mjs` |

---

## 2. Intentionally Deferred Major Upgrades

| Workspace | Package | Current | Latest | Exact Reason Deferred |
|---|---|---|---|---|
| `backend` | `@prisma/client`, `prisma` | `5.22.0` | `7.10.1` (`8.0.0-rc.36` RC) | `8.0.0-rc.36` is an RC; Prisma 6/7 introduces breaking `schema.prisma` / `prisma.config` changes requiring dedicated MongoDB provider validation. |
| `backend` | `express` | `4.22.3` | `5.3.0` | Express 5 introduces breaking router/query/middleware changes across 10 route modules; deferred to preserve API stability. |
| `frontend` | `tailwindcss` | `3.4.19` | `4.3.5` | Tailwind v4 drops `tailwind.config.js` JS theme config and `@tailwindcss/forms` v0.5 compatibility, requiring CSS-first rewrite. |
| `frontend` | `tailwind-merge` | `2.6.1` | `3.7.1` | `tailwind-merge@3.x` is built for Tailwind CSS v4; kept at `2.6.1` for Tailwind v3 compatibility. |

---

## 3. Breaking Changes Addressed & Files Modified

1. **Zod v4 Migration:**
   - [auth.validators.js](file:///c:/Users/USER/Desktop/skillority/backend/src/validators/auth.validators.js): `result.error.errors` -> `result.error.issues`
   - [profile.validators.js](file:///c:/Users/USER/Desktop/skillority/backend/src/validators/profile.validators.js): `result.error.errors` -> `result.error.issues`
   - [career.validators.js](file:///c:/Users/USER/Desktop/skillority/backend/src/validators/career.validators.js): `z.record(z.any())` -> `z.record(z.string(), z.any())`
2. **ESLint 9 Flat Config Migration:**
   - Created [frontend/eslint.config.mjs](file:///c:/Users/USER/Desktop/skillority/frontend/eslint.config.mjs) (`eslint-config-next/core-web-vitals`, `react-hooks/set-state-in-effect` and `react-hooks/purity` set to `warn` for pre-existing React 18/19 patterns).
   - Created [backend/eslint.config.mjs](file:///c:/Users/USER/Desktop/skillority/backend/eslint.config.mjs).
3. **Manifests & Lockfile:**
   - [frontend/package.json](file:///c:/Users/USER/Desktop/skillority/frontend/package.json), [backend/package.json](file:///c:/Users/USER/Desktop/skillority/backend/package.json), [pnpm-lock.yaml](file:///c:/Users/USER/Desktop/skillority/pnpm-lock.yaml).

---

## 4. Regression & Verification Results

- `pnpm install --frozen-lockfile`: **PASS** (`FROZEN_EXIT=0`)
- `node backend/tests/auth.unit.test.js`: **10 Passed, 0 Failed** (`UNIT_EXIT=0`)
- `node backend/tests/rbac.regression.test.js`: **21 Passed, 0 Failed** (`RBAC_EXIT=0`)
- `node backend/tests/security-remediation-phase5.test.js`: **6 Passed, 0 Failed** (`SEC5_EXIT=0`)
- `node backend/tests/security-audit-regression.test.js`: **13 Passed, 0 Failed** (`AUDIT_REG_EXIT=0`)
- `pnpm --filter backend test:db`: **0 Failures** (`TEST_DB=0`, 14.85s)
- `pnpm build:frontend`: **PASS** (`BUILD_EXIT=0`, 58/58 pages)
- `pnpm lint`: **0 Errors** (see final lint verification run)
- `pnpm --filter backend prisma:generate`: **PASS** (`PRISMA_GEN=0`, generated Prisma Client `v5.22.0` after stopping backend dev lock)
- `pnpm --filter backend exec prisma validate`: **PASS** (`PRISMA_VAL=0`)
- Post-generation `pnpm --filter backend test:db`: **PASS** (`TEST_DB=0`, 0 failures in 19.95s)
- ESLint 9 flat config check (`eslint --print-config`): **PASS** (`eslint.config.mjs` active in both `frontend` and `backend`)

---

## 5. Remaining `pnpm audit` Status

- **Production dependencies:** **0 vulnerabilities** (previously High `zod <4.6.6` fixed via `zod@4.6.7`).
- **Dev-only transitive dependencies:** **1 High** (`1243066`, `zod <4.6.6` inside `frontend > eslint-config-next > eslint-plugin-react-hooks > zod`). Not reachable in production runtime or application bundle.
