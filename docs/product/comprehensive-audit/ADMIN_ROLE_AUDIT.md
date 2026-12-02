# Skillority — Admin Role Audit

**Stitch Screens:** 13 | **Frontend Pages:** 15 | **Parity:** `5 FULL, 0 PARTIAL, 8 MISSING (+3 EXTRA)`

---

## 1. Capability Assessment

### Working End-to-End (`UI → API → DB`)
- **Admin Dashboard:** `admin/dashboard/page.jsx` loads live user/course/enrollment/coin economy statistics (`GET /api/admin/stats`) and pending reviews.
- **User Directory:** `admin/users/page.jsx` lists, filters, and paginates real users (`GET /api/admin/users`).
- **Course Moderation Workflow:** `admin/courses/reviews/page.jsx`, `reviews/[id]/page.jsx`, and `reviews/[id]/decide/page.jsx` inspect `PENDING_REVIEW` courses and submit `APPROVED` / `REJECTED` decisions (`POST /api/courses/:id/review-decision`).
- **Instructor Invitations (Extra vs Stitch):** `admin/instructors/page.jsx` invites instructors (`POST /api/auth/admin/instructors/invite`) and lists existing instructors.
- **Career Paths Admin (Extra vs Stitch):** `admin/careers/page.jsx` creates and deletes `CareerPath` records.

### Missing & Incomplete Features
1. **User Details & Status Governance Static (P1):** `admin/users/[id]/page.jsx` and `admin/users/[id]/manage/page.jsx` have `NO_API_CALLS`, even though `PATCH /api/admin/users/:id/status` exists in `admin.routes.js:14` (and revokes JWT sessions via `tokenVersion`).
2. **Platform Activity & Audit Log Static (P2):** `admin/activity/page.jsx` and `admin/activity/log/page.jsx` have `NO_API_CALLS`; no `AuditLog` model or `/api/admin/activity` endpoint exists.
3. **Reports & Analytics Static (P2):** `admin/reports/page.jsx` has `NO_API_CALLS` (no multi-domain analytics endpoint beyond basic `/api/admin/stats`).
4. **Admin Notifications Static (P1):** `admin/notifications/page.jsx` has `NO_API_CALLS` despite `messagingApi` existing.
5. **Admin Profile & Settings Static (P3):** `admin/profile/page.jsx` and `admin/settings/page.jsx` have `NO_API_CALLS`.
6. **Opportunity Moderation UI Missing:** Backend `PATCH /api/careers/admin/opportunities/:id/moderate` exists (`career.routes.js:110`), but Admin has no UI page to moderate Company opportunities.
