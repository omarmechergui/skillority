# Skillority — Email & External Services Integration Report

**Date:** 2026-12-02

## 1. Environment Inspection
- `RESEND_API_KEY`: **Not configured** (`BLOCKED BY EXTERNAL DEPENDENCY`)
- `EMAIL_FROM`: **Not configured** (`BLOCKED BY EXTERNAL DEPENDENCY`)
- `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS`: **Not configured**

## 2. Implemented & Verified Controls (`VERIFIED`)
- `backend/src/services/email.service.js` validates `RESEND_API_KEY` and sender email format (`isValidSender`), accurately returns `{ delivered: false, provider: 'resend', status, error: 'DELIVERY_FAILED' }` on provider errors, and safely short-circuits without logging raw codes or tokens when unconfigured.
- Added `sendPasswordResetEmail` and `sendInstructorInvitationEmail` alongside `sendVerificationEmail`, and removed dev-mode raw reset token logging from `auth.controller.js`.
- Enforced server-side 60-second resend cooldown (`429 RESEND_COOLDOWN`) in `auth.controller.js` (`resendVerification`).
- Enhanced `frontend/src/app/(public)/auth/verify-email/page.jsx` with 60-second resend cooldown countdown, 6-digit paste support, and Backspace focus navigation.
- Live E2E (`e2e/staging-live-e2e.spec.js`) verified signup (`201`), `requireVerified` (`403`), invalid code (`400`), immediate resend cooldown (`429`), and `/auth/verify-email` UI error handling.

## 3. External Blocker (`BLOCKED BY EXTERNAL DEPENDENCY`)
- Live email delivery to a real inbox is **NOT VERIFIED** because `RESEND_API_KEY` and `EMAIL_FROM` are not provisioned.
