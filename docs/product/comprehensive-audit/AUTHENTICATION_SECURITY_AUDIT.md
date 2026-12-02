# Skillority — Authentication & Security Audit

**Audit Date:** 2026-12-02  
**Sources:** Direct inspection of `auth.controller.js`, `auth.middleware.js`, `jwt.js`, `security.js`, `wallet.service.js`, `next.config.js`, `apiClient.js`, and `docs/security/testing/SECURITY_FINAL_REPORT.md` (200-ID campaign).

---

## 1. Authentication & Session Architecture

- **Password Hashing (`backend/src/utils/security.js:4-12`):** `bcryptjs` with `SALT_ROUNDS = 12`. Verified via `auth.unit.test.js` (10/10 PASS).
- **JWT & Secrets (`backend/src/utils/jwt.js:25-71`):** Enforces 32+ char secrets (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`), rejects known insecure placeholders in production, embeds unique `jti` (`crypto.randomUUID()`), short-lived access token (`15m`), 7-day refresh token.
- **Refresh Token Rotation & Reuse Detection (`auth.controller.js:334-459`):**
  - Refresh tokens are SHA-256 hashed (`hashCryptoToken`) before DB storage (`RefreshToken`).
  - Rotation executes atomically in `prisma.$transaction`.
  - Reuse of a revoked refresh token triggers full session revocation (`RefreshToken.updateMany({ revoked: true })` + `User.tokenVersion` increment).
- **Fail-Closed Auth Middleware (`auth.middleware.js:9-111`):** Verifies JWT signature, checks DB user existence, `isActive`, and `tokenVersion` on every protected request (returns 503 if DB is unreachable).
- **Logout (`auth.controller.js:282-329`):** Revokes refresh token, increments `tokenVersion`, clears `accessToken` and `refreshToken` cookies.

---

## 2. Authorization & Coin Economy Security

- **RBAC (`auth.middleware.js`):** `requireRole(...)` and `requireOwnershipOrAdmin(...)` protect all role-specific routes; unpublished courses (`DRAFT`, `PENDING_REVIEW`, `REJECTED`) are restricted to Admin & owner Instructor (`course.service.js:124-132`).
- **Messaging IDOR Protection (`messaging.service.js:66-78`):** `sendMessage` verifies sender is an existing participant before appending to a `conversationId`.
- **Coin Economy Integrity (`wallet.service.js`, `learning.service.js`, `assessment.service.js`):**
  - Chapter unlocks and quiz rewards execute inside `prisma.$transaction` with balance checks preventing negative balances and TOCTOU double-rewards.
  - Ad reward sessions use HMAC-SHA256 signed one-time tokens (`generateAdSessionToken` / `verifyAdSessionToken`) with 15-second minimum watch time in production and `MAX_DAILY_ADS = 5`.

---

## 3. Security Gaps & Accepted Risks

| ID | Severity | Finding & Evidence |
|---|---|---|
| **SEC-01** | **High** | **Email Verification Bypassed at Signup:** `auth.controller.js:49,135` hardcodes `isVerified: true` at registration, and `auth/verify-email/page.jsx` is a client-side `setTimeout` stub. Anyone can register with unowned emails. |
| **SEC-02** | **High** | **Missing Instructor Accept-Invite UI:** Backend invite verification/acceptance (`auth.routes.js:97-105`) is secure (7-day expiry, SHA-256 token hash), but has no frontend page; `instructor.controller.js:64` returns raw `invitationToken` to Admin UI. |
| **SEC-03** | **Medium (Accepted)** | **JWT Access Token in `localStorage` (`FIND-09`):** `apiClient.js:68,106` & `auth.js:54` store `skillority_token` in `localStorage` alongside HttpOnly cookies, increasing XSS blast radius (mitigated by CSP without `'unsafe-eval'` in `next.config.js:35`). |
| **SEC-04** | **Medium** | **No Server-Side Next.js Middleware:** `frontend/` relies solely on client-side `AuthGuard.jsx`; HTML shell of protected routes is statically/dynamically served before client redirect. |
| **SEC-05** | **Low** | **Dev Password Reset Token Console Log:** `auth.controller.js:488-490` logs reset tokens in non-production; ensure `NODE_ENV=production` is strictly enforced in staging/prod. |
