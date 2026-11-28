# Skillority — Full Human QA & Real User Journey Audit Report

**Audit Date:** 2026-11-26  
**Auditor Role:** Senior QA Engineer, Product Tester & Security Tester  
**Audit Method:** Real browser interaction (Playwright Chromium headless UI clicks, form inputs, reloads, navigation, console & network inspection) + PostgreSQL/Prisma MongoDB Atlas persistence verification.  
**Rule Compliance:** Application source code was **not** modified during QA. Existing demo data was preserved; newly created test entities are prefixed with `[QA-HUMAN]`. No secrets, passwords, or JWT tokens are exposed.

---

## QA Execution Log

| Timestamp (Local) | Phase | Status | Summary |
|---|---|---|---|
| 2026-11-26 18:47 | Env Prep | Completed | Verified Atlas DB (`649` users, `151` courses, `1,244` enrollments), inspected ports, confirmed 4 demo roles |
| 2026-11-26 18:48 | Phase 1 (Student) | In Progress | Running A (Auth), B (Dashboard), C (Discovery/Signup/Enroll), D (Learning), E–J |

---

## Environment Details

- **OS / Shell:** Windows (`win32`), PowerShell + Node.js v24.21.0 + pnpm
- **Frontend Server:** Next.js 16.4.6 (`next start` QA instance on `http://127.0.0.1:3056` — note host processes PID `14148` on `:3000` [`Closed`] and PID `15696` on `:5000` did not accept connections, documented as env blocker)
- **Backend Server:** Express.js QA instance on `http://127.0.0.1:5055` (browser `/api/**` bridged transparently)
- **Database:** MongoDB Atlas (`skillority`, verified via Prisma Client: `649` users, `151` courses, `1,244` enrollments, `44` opportunities, `265` applications, `372` certificates, `298` messages, `845` notifications)
- **Browser & Viewports:** Chromium (Playwright), default `1440x900` desktop (+ `1280x720`, `768x1024`, `390x844` in Phase 7)
- **Seeded Demo Accounts Verified (no secrets printed):**
  - Student: `student.demo@skillority.app` (`Nour Ben Salem`, `5` enrollments, `395` coins)
  - Instructor: `instructor.demo@skillority.app` (`Dr. Karim Mansour`, `8` authored courses)
  - Recruiter / Company: `recruiter.demo@skillority.app` (`Amira Bouazizi`, `InstaDeep Tunisia`)
  - Admin: `admin.demo@skillority.app` (`Omar Mechergui`)

---

*Phase results, bug register, screenshots (`docs/QA/HUMAN_QA_EVIDENCE/`), and recommendations are appended below after each phase.*
