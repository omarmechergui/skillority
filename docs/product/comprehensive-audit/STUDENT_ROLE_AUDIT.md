# Skillority — Student Role Audit

**Stitch Screens:** 19 | **Frontend Pages:** 22 | **Parity:** `9 FULL, 10 PARTIAL, 0 MISSING (+3 EXTRA)`

---

## 1. Capability Assessment

### Working End-to-End (`UI → API → DB`)
- **Onboarding & Dashboard:** `onboarding/student/page.jsx` and `student/dashboard/page.jsx` load live profile, enrolled courses, and wallet balance.
- **Course Discovery & Enrollment:** `student/learn/page.jsx` and `student/courses/[id]/page.jsx` support search, category/level filters, free enrollment, and atomic Coin unlocks for Chapter 6+.
- **Coins Wallet & Rewards:** `student/wallet/page.jsx` wires Daily Login (+5 Coins), Daily Study Missions (max +25/day), Rewarded Learning Box (`ad-session/initiate` + `claim-ad-reward`), and transaction ledger.
- **Career Opportunities & Applications:** `student/careers/page.jsx`, `careers/[id]/page.jsx`, and `careers/applications/page.jsx` support browsing, applying, withdrawing, interview viewing, and offer accept/decline.
- **Career Paths (Extra):** `student/careers/paths/**` and `careers/dashboard/page.jsx` provide interactive career roadmaps and goal tracking.
- **Community & Notifications:** `student/community/**` and `student/notifications/page.jsx` are fully wired to MongoDB.

### Incomplete / Partial Features
1. **Lesson Viewer (`lessons/[lessonId]/page.jsx`):** Renders `TEXT`, `CODE`, `CALLOUT`, `LIST`, and marks completion, **but lacks** AI voice/TTS support, image/video rendering, and the 5-question quick test.
2. **Chapter Quiz & Final Assessment (`quiz/page.jsx`, `assessment/page.jsx`):** Work end-to-end, **but** `assessment.service.js:104,185` defaults passing scores to `70%` / `75%` instead of `80%`, and Final Assessment lacks PDF certificate download and public verification UI (`/verify/[credentialId]`).
3. **Learning Progress (`student/progress/page.jsx`):** Missing Chapter Quiz history/coin earnings table and certificate PDF download / shareable link.
4. **Saved Opportunities (`student/careers/page.jsx:42`):** Stored in `useState([])` only (lost on refresh); `careers/applications/page.jsx` lacks a Saved tab.
5. **Language Learning & AI Practice:** Listed in requirements, but no dedicated Language Learning or AI Language Practice feature exists in Stitch or the codebase.
6. **Student Chat (`student/messages/page.jsx`):** Cannot initiate new conversations or filter by `Peers`/`Instructors`/`Recruiters`.
7. **Student Profile & Settings (`student/profile`, `student/settings`):** Profile lacks `Add Project` & `Download Talent Card`; Settings tabs for notifications, language, and password are non-persistent.
