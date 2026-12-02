# Skillority — Staging Validation Report

**Date:** 2026-12-02  
**Target Environment:** Isolated staging database `skillority_staging` (`cluster0.rdjpu.mongodb.net`), Express API on `http://localhost:5000`, Next.js frontend on `http://localhost:3000`.  
**Credentials Handling:** Isolated configuration stored in gitignored `backend/.env.staging` (no secrets exposed in repository or logs).

## 1. Staging Isolation & Health Check
- `backend/.env` targets `skillority` (left untouched).
- `backend/.env.staging` targets `skillority_staging`.
- `GET http://localhost:5000/api/health` returned HTTP `200` with:
  `{"status":"ok","database":"connected","service":"skillority-backend","environment":"development"}`.

## 2. Schema, Seeding & Integrity
- `prisma db push --skip-generate` created 30 collections and all unique/composite indexes on `skillority_staging` in `18.20s`.
- `backend/prisma/seed.js` populated deterministic staging data in `175.48s`.
- `backend/prisma/validate-database.js` passed with `0` failures in `13.25s`.

## 3. Live Staging Bug Discovered & Fixed
- **Concurrent `UserSettings` Creation Race (`P2002`):** During live React StrictMode page hydration on `/student/settings`, concurrent `GET /api/profiles/settings` requests triggered `Unique constraint failed on UserSettings_userId_key`. Replaced `findUnique` + `create` with atomic `prisma.userSettings.upsert` in `backend/src/services/profile.service.js`, verified via live Playwright re-run.

## 4. Remaining Staging Limitation
- External email delivery (`RESEND_API_KEY`, `EMAIL_FROM`) is unconfigured in `.env` / `.env.staging`, so live inbox delivery remains unverified.
