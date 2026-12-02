# Skillority — Company / Recruiter Role Audit

**Stitch Screens:** 20 | **Frontend Pages:** 17 | **Parity:** `7 FULL, 2 PARTIAL, 11 MISSING`

---

## 1. Capability Assessment

### Working End-to-End (`UI → API → DB`)
- **Company Onboarding & Dashboard:** `onboarding/company/page.jsx` and `company/dashboard/page.jsx` load real metrics, opportunities, and applications.
- **Opportunities List, Create & Close:** `company/opportunities/page.jsx` and `opportunities/create/page.jsx` create and close `Opportunity` records in MongoDB.
- **Applications Inbox, Detail & Pipeline:** `company/applications/page.jsx`, `applications/[id]/page.jsx`, and `company/pipeline/page.jsx` support full applicant evaluation (`rating`, `internalNotes`), stage transitions, interview scheduling (`Interview`), and offer creation (`Offer`).
- **Company Public Profile:** `company/profile/page.jsx` loads from `GET /api/profiles/me`.

### Missing & Incomplete Features
1. **Talent Discovery, Saved Candidates & Candidate Profile Static (P1):** `company/talent/page.jsx`, `talent/saved/page.jsx`, `talent/[id]/page.jsx`, and `talent/[id]/evaluate/page.jsx` all have `NO_API_CALLS` and render hardcoded mock students. No backend talent search or `SavedCandidate` model exists.
2. **Recruiter Messages & Candidate Chat Static (P1):** `company/messages/page.jsx` has `NO_API_CALLS` (mock inbox) despite `messagingApi` existing on the backend.
3. **Recruiter Notifications Static (P1):** `company/notifications/page.jsx` has `NO_API_CALLS` despite `messagingApi.getNotifications` existing.
4. **Opportunity Detail & Edit Static (P1):** `company/opportunities/[id]/page.jsx` and `opportunities/[id]/edit/page.jsx` have `NO_API_CALLS` even though `GET/PATCH /api/careers/opportunities/:id` exist in `career.routes.js:76,91`.
5. **Recruiter Personal Profile & Settings (P2/P3):** `company/profile/personal/page.jsx` has `NO_API_CALLS`; `company/settings/page.jsx` only persists profile fields (2FA, sessions, and notification channels are non-persistent).
