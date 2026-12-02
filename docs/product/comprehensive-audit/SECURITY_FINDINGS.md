# Skillority — Security Findings Register

**Sources:** Live static code inspection + `docs/security/testing/SECURITY_FINAL_REPORT.md` (200-ID campaign).

| ID | Severity | Category | Finding & Evidence | Remediation Recommendation |
|---|---|---|---|---|
| **SEC-01** | **High** | Authentication | **Email Verification Bypassed:** `auth.controller.js:49,135` sets `isVerified: true` on signup; `auth/verify-email/page.jsx` is a fake `setTimeout` stub. | Implement `EmailVerificationToken` model, signed OTP/token email dispatch, `POST /api/auth/verify-email`, and gate sensitive actions on `isVerified`. |
| **SEC-02** | **High** | Onboarding / RBAC | **Missing Instructor Accept-Invite UI:** `instructor.controller.js:64` returns raw `invitationToken` to Admin; no `/auth/accept-invitation` UI exists. | Build `/auth/accept-invitation` page consuming `GET/POST /api/auth/instructors/*` and deliver invite links securely. |
| **SEC-03** | **Medium** | Client Session (`FIND-09`) | **JWT in `localStorage`:** `apiClient.js:68,106` & `auth.js:54` store `skillority_token` in `localStorage` alongside HttpOnly cookies. | Rely exclusively on HttpOnly `accessToken` + `refreshToken` cookies and remove `localStorage` JWT storage. |
| **SEC-04** | **Medium** | Authorization | **Client-Only Route Guards:** `frontend/` has no `middleware.js`; `AuthGuard.jsx` redirects client-side after initial render. | Add Next.js `middleware.js` cookie-presence/role check for protected route groups. |
| **SEC-05** | **Medium** | Infrastructure (`FIND-012`) | **Express `trust proxy: 1`:** `app.js:22` trusts first proxy hop (`X-Forwarded-For` spoofing if backend is exposed directly without reverse proxy). | Ensure production deployment places backend strictly behind a trusted reverse proxy / load balancer. |
| **SEC-06** | **Low** | Data / Logging | **Dev Password Reset Log:** `auth.controller.js:488-490` logs raw reset token when `NODE_ENV !== 'production'`. | Enforce `NODE_ENV=production` in all deployed environments. |
| **SEC-07** | **Low** | Dependencies (`FIND-08`) | **Dev-only `eslint` advisories:** Documented in `SECURITY_FINAL_REPORT.md` (no production runtime impact). | Monitor and update devDependencies on next maintenance cycle. |
