# Skillority — Instructor Role Audit

**Stitch Screens:** 17 | **Frontend Pages:** 17 | **Parity:** `7 FULL, 4 PARTIAL, 6 MISSING`  
**Core Rule:** Instructor access is strictly Admin-invitation only.

---

## 1. Capability Assessment

### Working End-to-End (`UI → API → DB`)
- **Instructor Onboarding & Dashboard:** `onboarding/instructor/page.jsx` and `instructor/dashboard/page.jsx` load live authored courses and student stats.
- **Course Lifecycle (Create, List, Overview, Submit):** `instructor/courses/page.jsx`, `courses/create/page.jsx`, and `courses/[id]/page.jsx` create `DRAFT` courses and submit them for Admin review (`PENDING_REVIEW`).
- **Student Directory & Detail:** `instructor/students/page.jsx`, `students/directory/page.jsx`, and `students/[id]/page.jsx` display real enrolled learners.
- **Instructor Profile:** `instructor/profile/page.jsx` loads/displays profile from `GET /api/profiles/me`.

### Missing & Incomplete Features
1. **Invitation Acceptance UI Missing (P0):** Backend `GET /api/auth/instructors/invitation/:token` and `POST /api/auth/instructors/accept-invitation` exist, **but no frontend page** exists for invited instructors to accept their invite.
2. **Assessment Builder Mock / Broken (P0):** `instructor/courses/[id]/assessment/edit/page.jsx` uses hardcoded state + `localStorage` (`NO_API_CALLS`). `updateCourseSchema` (`course.validators.js:13`) omits `finalAssessment`. Additionally, `navigationConfig.js:45` links `Assessments` to `/instructor/assessments` (**404**).
3. **Lesson Create & Previews Unwired (P1):** `lessons/create/page.jsx`, `lessons/[lessonId]/preview/page.jsx`, and `assessment/preview/page.jsx` have `NO_API_CALLS` (static UI).
4. **Hybrid Lesson Builder Gaps (P1):** `lessons/[lessonId]/edit/page.jsx` saves `TEXT`/`CODE`/`CALLOUT` blocks, **but lacks** AI Audio/voice blocks, Image/File upload, and 5-question Quick Test authoring.
5. **Curriculum Builder Gaps (P2):** `curriculum/page.jsx` supports adding chapters/lessons, but chapter/lesson reordering, deletion, and chapter quiz editing are not wired.
6. **Student Course Progress Matrix & Notifications Unwired (P1/P2):** `instructor/students/[id]/courses/[courseId]/page.jsx` and `instructor/notifications/page.jsx` have `NO_API_CALLS`.
7. **Instructor Settings (P2):** `instructor/settings/page.jsx` only persists profile fields; 2FA, session revocation, and notification toggles are non-persistent.
