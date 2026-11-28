# SKILLORITY — Dependency Audit Report

**Audit Date:** 2026-11-28
**Runtime Environment:** Node.js `v24.21.0`, pnpm `12.6.0`
**Workspaces:** Root (`skillority`), `frontend`, `backend`

---

## 1. Complete Dependency Inventory (Pre-Upgrade Baseline vs. Latest Stable)

| Workspace | Package | Type | Baseline Installed | Latest Stable | Classification | Security Advisory |
|---|---|---|---|---|---|---|
| `root` | `@playwright/test` | dev | `1.65.1` | `1.65.1` | Up to date | None |
| `backend` | `@prisma/client` | prod | `5.22.0` | `7.10.1` | Category B (Major) | None |
| `backend` | `bcryptjs` | prod | `2.4.3` | `3.0.3` | Category B (Major) | None |
| `backend` | `cookie-parser` | prod | `1.4.7` | `1.4.7` | Up to date | None |
| `backend` | `cors` | prod | `2.8.6` | `2.8.6` | Up to date | None |
| `backend` | `dotenv` | prod | `16.6.1` | `18.0.10` | Category B (Major) | None |
| `backend` | `express` | prod | `4.22.3` | `5.3.0` | Category B (Major) | None |
| `backend` | `express-rate-limit` | prod | `7.5.1` | `8.7.5` | Category B (Major) | None |
| `backend` | `helmet` | prod | `8.3.0` | `8.3.0` | Up to date | None |
| `backend` | `jsonwebtoken` | prod | `9.0.3` | `9.0.3` | Up to date | None |
| `backend` | `zod` | prod | `3.25.76` | `4.6.7` | Category B (Major) | **High** (`1243066`, `<4.6.6`) |
| `backend` | `eslint` | dev | `8.57.1` | `10.16.0` | Category B (Major / Deprecated) | None |
| `backend` | `prisma` | dev | `5.22.0` | `7.10.1` (`8.0.0-rc.36` RC) | Category B (Major) | None |
| `frontend` | `clsx` | prod | `2.1.1` | `2.1.1` | Up to date | None |
| `frontend` | `geist` | prod | `1.9.2` | `1.9.2` | Up to date | None |
| `frontend` | `lucide-react` | prod | `1.72.0` | `1.82.0` | Category A (Minor) | None |
| `frontend` | `next` | prod | `16.4.6` | `16.4.6` | Up to date | None |
| `frontend` | `react` | prod | `19.3.1` | `19.3.1` | Up to date | None |
| `frontend` | `react-dom` | prod | `19.3.1` | `19.3.1` | Up to date | None |
| `frontend` | `tailwind-merge` | prod | `2.6.1` | `3.7.1` | Category B (Major) | None |
| `frontend` | `@tailwindcss/forms` | dev | `0.5.11` | `0.5.11` | Up to date | None |
| `frontend` | `autoprefixer` | dev | `10.6.2` | `10.7.0` | Category A (Minor) | None |
| `frontend` | `eslint` | dev | `8.57.1` | `10.16.0` | Category B (Major / Deprecated) | None |
| `frontend` | `eslint-config-next` | dev | `14.2.35` | `16.4.6` | Category B (Major) | **High + 2 Mod** (`glob`, `minimatch`) |
| `frontend` | `postcss` | dev | `8.5.32` | `8.5.34` | Category A (Patch) | None |
| `frontend` | `tailwindcss` | dev | `3.4.19` | `4.3.5` | Category B (Major) | None |

---

## 2. Security Advisories (`pnpm audit` Pre-Upgrade)

1. **`1109842` (High) — `glob` (`>=10.2.0 <10.5.0`, patched `>=12.0.0`):** CLI command injection via `-c/--cmd`. Path: `frontend > eslint-config-next@14.2.35 > @next/eslint-plugin-next > glob`. Dev-only; resolved by upgrading `eslint-config-next` to `16.4.6`.
2. **`1244013` (Moderate) — `glob` (`>=9.0.0 <=14.0.1`, patched `>=14.0.2`):** AbortSignal cancellation bypass. Path: `frontend > eslint-config-next@14.2.35 > @next/eslint-plugin-next > glob`. Dev-only; resolved by upgrading `eslint-config-next` to `16.4.6`.
3. **`1244623` (Moderate) — `minimatch` (`>=7.0.0 <11.0.1`, patched `>=11.0.1`):** ReDoS via globparts amplification. Path: `frontend > eslint-config-next@14.2.35 > ... > @typescript-eslint/typescript-estree > minimatch`. Dev-only; resolved by upgrading `eslint-config-next` to `16.4.6`.
4. **`1243066` (High) — `zod` (`<4.6.6`, patched `>=4.6.6`):** Memory exhaustion validating oversized constrained collections. Path: `backend > zod@3.25.76`. Production dependency; resolved by migrating & upgrading `backend > zod` to `4.6.7`.

---

## 3. Compatibility & Major Upgrade Assessment

- **`zod` (`3.x -> 4.6.7`):** Safe to migrate. Only 3 locations in `backend/src/validators/` required Zod v4 updates (`result.error.errors` -> `result.error.issues` in `auth.validators.js` & `profile.validators.js`; `z.record(z.any())` -> `z.record(z.string(), z.any())` in `career.validators.js`).
- **`eslint-config-next` (`14.2.35 -> 16.4.6`) + `eslint` (`8.57.1 -> 9.39.5`):** Safe to migrate to ESLint 9 flat config (`eslint.config.mjs`). Eliminates Next.js/eslint-config-next version skew and all 3 `glob`/`minimatch` advisories.
- **`bcryptjs` (`2.4.3 -> 3.0.3`), `dotenv` (`16.6.1 -> 18.0.10`), `express-rate-limit` (`7.5.1 -> 8.7.5`):** API-compatible with Skillority's usage on Node 24.
- **`@prisma/client` & `prisma` (`5.22.0 -> 7.10.1` / `8.0.0-rc.36`):** Deferred. `8.0.0-rc.36` is an RC (excluded), and Prisma 6/7 introduces breaking schema/config changes (`prisma.config.ts`, `url` removal in v7) requiring dedicated MongoDB provider migration validation.
- **`tailwindcss` (`3.4.19 -> 4.3.5`) & `tailwind-merge` (`2.6.1 -> 3.7.1`):** Deferred. Tailwind v4 removes `tailwind.config.js` JS theme config and `@tailwindcss/forms` v0.5 compatibility, risking UI regressions; `tailwind-merge@3.x` targets Tailwind v4.
- **`express` (`4.22.3 -> 5.3.0`):** Deferred. Express 5 introduces router/query/middleware breaking changes; kept on stable 4.x LTS to preserve 10 route modules without regression risk.
