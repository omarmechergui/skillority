# Skillority — Google Stitch Screen Inventory

**Stitch Project:** `projects/18071031776430288694`  
**Project Name:** `Duplicate of Skillority Platform Redesign`  
**Design System:** `Clear Horizon` (`assets/25efd168ab594139b2ad000c09fdc730`)  
**Total Screens Inspected:** **76** (100% of screens returned by `StitchMCP:list_screens`, HTML downloaded and parsed via `StitchMCP:download_file`)  
**Audit Baseline:** Git `main` @ `8a6cd334691cc4ec9fac59867a5a5e97faf8dde2` (clean working tree)

---

## 1. Screen Count Breakdown by Role

| Role / Area | Screen Count | Share |
|---|---:|---:|
| Public / Auth | 7 | 9.2% |
| Student | 19 | 25.0% |
| Instructor | 17 | 22.4% |
| Company / Recruiter | 20 | 26.3% |
| Admin | 13 | 17.1% |
| **Total** | **76** | **100.0%** |

All 76 screens target `DESKTOP` (`2560px` width, heights ranging from `2048px` to `7816px`) and use the **Clear Horizon** light-mode design system (`GEIST` sans-serif + `JetBrains Mono` / `Geist Mono`, primary `#2563EB` / `#004AC6`, secondary coin amber `#D97706` / `#FEF3C7`, canvas `#F8FAFC` / `#F8F9FF`, card `#FFFFFF`).

---

## 2. Public & Authentication Screens (7)

| # | Stitch Screen Name | Screen ID | Purpose & Key UI / Interactions |
|---|---|---|---|
| 1 | `Skillority — Public Landing Page` | `929abc5a90184ade8fcad5958e0f99ce` | Marketing landing page ("Turn Your Skills Into Real Opportunities"), top nav (`Explore Learning`, `How It Works`, `For Companies`, `For Instructors`), course preview card, 4-step workflow, role value props. |
| 2 | `Skillority — Sign In` | `3d6d775dfeb94d4aab7a795140e45fed` | Email/password login form, password visibility toggle, "Remember me" checkbox, Forgot Password link, Sign Up link. |
| 3 | `Skillority — Sign Up` | `0d788dfe310642e580112a61eb626345` | Account registration (full name, email, password, confirm password, terms checkbox). Note: Instructor access is Admin-invitation only. |
| 4 | `Skillority — Forgot Password` | `8ba1bdeb73ff4453a039ed1d709330d5` | Email input, `Send Reset Link` button, confirmation state (`Email Sent!`), `Resend reset instructions`. |
| 5 | `Skillority — Password Reset` | `4706624a0743481f8da6eb80bf8d3673` | New password + confirm password fields with visibility toggle and `Reset Password` action. |
| 6 | `Skillority — Email Verification` | `5510224934374cccbc565c63f5eb6785` | 6-digit OTP verification code inputs, `Verify Email & Continue`, `Resend Now`, and `Wrong email? Change address` modal. |
| 7 | `Skillority — Role Selection` | `8e757571c5904faa87bf3cdf3f082628` | Post-signup role selection cards (`Student & Career Builder`, `Instructor & Educator`, `Company & Recruiter`) with `Continue to Personalize Profile`. |

---

## 3. Student Screens (19)

| # | Stitch Screen Name | Screen ID | Purpose & Key UI / Interactions |
|---|---|---|---|
| 8 | `Skillority — Student Onboarding` | `389d8eb080b241acac5015406d560520` | Multi-interest checkboxes, learning goal radio cards, curriculum engine tuning, `Finish Setup & Enter Student Dashboard`. |
| 9 | `Skillority — Student Dashboard` | `0e11a5087a034093b96a775d9d17e5b2` | Personalized greeting, active course progress card, Recommended Next Steps, active courses grid, global search, Coins badge, Coming Soon live session notice. |
| 10 | `Skillority — Learn Hub` | `202e876f690e4748ae3efed2f303d2db` | Course catalog & enrolled courses, category filter pills, search, level/free-access checkboxes, sort dropdown, `Enroll for Free` / `Resume Learning`. |
| 11 | `Skillority — Course Details` | `4a23a0653c6e49b399c7a71da6704df0` | Course syllabus, learning outcomes, 5-tier curriculum accordion, Chapter 0–5 Free vs Chapter 6+ `Unlock for 300 Coins`, `Resume Course`, `Share Course`, `Notify Me` for Coming Soon live sessions. |
| 12 | `Skillority — Chapter Details` | `dbfba881f401491b80913432ae7124da` | Chapter learning objectives, interactive lesson roadmap, `Take Quiz (Complete Lessons First)` gate, Meet placeholder (`Coming Soon`). |
| 13 | `Skillority — Student Lesson Viewer` | `56e2adeecbea4dde8c15030eb17ad28c` | Lesson video/media area, rich text/code blocks, interactive alignment/code sandbox, Key Takeaways, lesson outline sidebar, `Previous Lesson`, `Mark as Complete & Next Lesson`. |
| 14 | `Skillority — Chapter Quiz` | `3a63fde63c514f94b462b3e5e696b7b2` | 10-question quiz runner with Question Navigator (1–10), `Review Later` bookmark, `Previous Question`, `Confirm & Next`, `Review & Submit Quiz`, 80% passing threshold & coin reward info. |
| 15 | `Skillority — Final Assessment` | `36973bb5303843ce9bfef67516a6dcfb` | Final assessment completion & Verified Credential Document, competency breakdown, `Download Verified PDF Certificate`, `Add to LinkedIn & Portfolio`, `Copy Shareable Link`, matched job opportunities CTA. |
| 16 | `Skillority — Learning Progress` | `0c75bd344d1741b9b8de6395dabccc78` | Active/Archived course roadmaps, Chapter Quiz Performance & Coin Earnings table, Earned Verified Credentials & Certificates (`View Certificate`, `download`, `share`), beta waitlist CTA. |
| 17 | `Skillority — Coins Wallet` | `06485739c3304a5e84434f9bfd208eb7` | Coin balance & earning summary, `Daily Login Reward` (+5), `Daily Study Missions` (max +25/day), `Rewarded Learning Box` (`Open Reward Box`), `Coin Policy & Rules` modal, transaction ledger with `All` / `Earned Only` / `Spent Only` tabs. |
| 18 | `Skillority — Student Career Opportunities` | `79547790aeb94096a586ea4cda73ed21` | Job & internship search, match-score filter (`Minimum 70% Match`), `All` / `High Match` tabs, bookmark button, My Career Hub sidebar (`Track Applications`, `Saved Opportunities`, `Public Talent Card`), pagination. |
| 19 | `Skillority — Opportunity Details & Application` | `dbf83dc12f5b44dfaf8342ce32ffebf2` | Role details, AI/skill match explanation, company summary, mentorship guarantee, application form (resume replace, GitHub URL, cover note, `Save Draft`, `Review & Submit Application`), bookmark toggle. |
| 20 | `Skillority — My Applications & Saved Opportunities` | `3aebee52239b42cba8cdd559c94e7412` | Tabs for `My Applications` & `Saved Opportunities`, search/filter, `View Submitted Application`, `Withdraw Application` confirmation modal, `Prepare for Interview`, `Message Recruiter`, `Apply Now` / `Remove` on saved items. |
| 21 | `Skillority — Community Feed` | `596c2d5d16204f83ae42479b36b5b1e4` | Quick post composer bar, category filter tabs (`All Discussions`, `Questions & Help`, `Project Showcases`, `Study Groups`, `Career Advice`), post cards with likes/comments/share, Trending Topics, Active Study Peers, Live Study Rooms (Coming Soon). |
| 22 | `Skillority — Create Community Post` | `52e654bfcc5b4ff5bd3d017cf04108eb` | Visibility selector, category selector, title input, rich-text formatting toolbar + image/code/math blocks, discussion tips sidebar. |
| 23 | `Skillority — One-to-One Student Chat` | `002888e279a54f00b81f651888127dc6` | Conversation list with `All` / `Peers` / `Instructors` / `Recruiters` tabs, search, 1-on-1 chat thread, `1-on-1 Office Hours Coming Soon` badge, `View Profile`, message composer with attach/code/emoji. |
| 24 | `Skillority — Notifications` | `c94b340d66fb430b9cd77b5593c228d6` | Notification feed grouped by `Today` / `Earlier this week`, filter tabs (`All`, `Unread`, `Learning`, `Career`, `Community`, `Messages`), `Mark All as Read`, individual `Mark Read`, preferences link. |
| 25 | `Skillority — Student Profile` | `302749e9b0dd4f38bacfa4a7aa52843e` | Public/student portfolio view: About Me, Career Focus & Interests, Skills, Experience & Projects (`Add Project`), Community Activity, `Edit Profile`, `Share Profile`, `Download Talent Card`. |
| 26 | `Skillority — Student Settings` | `d06887c3079442ef86d1d986be8856ab` | 5-section settings: Account Information (photo upload, email change), Preferences & Language (accessibility/visual comfort), Notification Preferences, Privacy & Security (password update), Help & Support, Logout. |

---

## 4. Instructor Screens (17)

| # | Stitch Screen Name | Screen ID | Purpose & Key UI / Interactions |
|---|---|---|---|
| 27 | `Skillority — Instructor Onboarding` | `1642bb58d6ea456888a786343162a1cb` | Personal/contact details, teaching field & skill tags, experience level radio cards (`Beginner` / `Some` / `Experienced`), `Complete Educator Profile & Enter Course Studio`. |
| 28 | `Skillority — Instructor Dashboard` | `548ad7576303480abc604deeebff77fa` | Greeting, My Recent Courses, Recent Student Learning Activity (`Reply to Learner`), Review & Admin Queue (`View Review Notes`, `Continue Editing`), `Create New Course`, Curriculum Guidelines. |
| 29 | `Skillority — Instructor My Courses` | `2531e1e32d0a4fce822fad8f00c8d1cb` | Course catalog management with status tabs (`All`, `Published`, `Under Review`, `Drafts`, `Changes Requested`, `Approved`), search/filter, `Export Analytics`, `Create New Course`, per-course actions. |
| 30 | `Skillority — Instructor Create Course` | `696c5e4eb9d54ae4b3f39b85d3548b64` | Course metadata form, rich-text syllabus editor, thumbnail upload (`Browse Files`), difficulty radio, dynamic learning objectives (`Add Another Learning Objective`), `Save as Draft`. |
| 31 | `Skillority — Instructor Course Management Overview` | `6202833e1d5c44b3b3431d36c9586424` | Course overview, 5-tier taxonomy pipeline status, Final Assessment summary (`Review Question Bank`), Governance & Status, Coin Access Rules, `Edit Details`, `View Learners`, `Submit Course Update for Review`. |
| 32 | `Skillority — Course Curriculum Builder` | `0dd3527558a04482a68471135e0f1f1b` | Interactive Curriculum Tree, Chapter editor (add/edit/delete/reorder), Lesson list (`Add New Lesson`, `Open Lesson Builder`), Chapter Quiz settings/edit, Level 5 Final Assessment link, `Save Draft`, `Preview Curriculum`. |
| 33 | `Skillority — Instructor Hybrid Lesson Builder` | `a2969e8528e64885816b754bd67f6677` | Block-based lesson editor supporting `Rich Text`, `Code Snippet`, `Image Asset`, `File Download`, `AI Audio` (voice/TTS), and `Quick Test` (5-question check), Block Properties panel, `Save Draft`, `Preview as Student`. |
| 34 | `Skillority — Instructor Lesson Preview` | `f3d585dba9ae48518b389aa2e6cd4512` | Student-view preview of lesson including AI audio player (`play_arrow`, `1.0x`, `volume_up`), code sandbox (`Copy Code`, `Run Sandbox`), Reference Materials, Quick Knowledge Check, `Mark as Complete & Continue`. |
| 35 | `Skillority — Instructor Assessment Builder` | `2dfe4fa945424504a61e2ece293b1ccb` | Chapter Quiz & Assessment authoring: question list, `Add New Question`, copy/delete/revisions, prompt textarea, 4+ answer options with `Mark as Correct` radio, code snippet attach, `Save Draft`, `Preview Assessment`. |
| 36 | `Skillority — Instructor Assessment Preview` | `11798987b31a4053ae49c931a16a6b5a` | Interactive preview of assessment with Question Palette (`01`–`10`), `Flag for Review`, `Clear Selection`, `Toggle Explanation`, `Previous` / `Save & Next Question`. |
| 37 | `Skillority — Instructor Student Management Dashboard` | `4235688954064470ab68efeb64d61876` | Cohort overview, Course-Level Learner Distribution table, Recent Student Activity, Recent Enrollments, `Export Cohort Roster`, `View Student Directory`. |
| 38 | `Skillority — Instructor Student Directory` | `5f220050acf34dbda5d1c6d152884253` | Searchable/filterable table of enrolled students (`Student`, `Enrolled Course`, `Enrollment Date`, `Current Chapter & Lesson`, `Quiz Completion`, `Last Active`, `Action`), `Export CSV Roster`, pagination. |
| 39 | `Skillority — Instructor Student Profile & Learning Progress` | `7b73b485b9fd410c8f2e98319102da9b` | Individual learner view: Chapter-by-Chapter Learning Timeline, Recent Learning Milestones, `Message Learner via Chat`, private diagnostic notes (`Save Note`). |
| 40 | `Skillority — Instructor Student Course Progress` | `f7a2caead0804fb6942548db4ef27d10` | Per-course cohort matrix table (`Student`, `Overall %`, `Ch 0`..`Ch 6`, `Final Assessment`), filter tabs (`All`, `On Track`, `Incomplete Lessons`, `Behind on Chapter Quiz`), `Export Progress Matrix`. |
| 41 | `Skillority — Instructor Notifications` | `b10a965745e64bc2bd63808e55ce5ebb` | Notification feed with tabs (`All`, `Course Reviews`, `Student Activity`, `Platform Updates`), `Mark All as Read`, contextual CTAs (`View Review Status`, `Inspect Student Record`). |
| 42 | `Skillority — Instructor My Profile` | `d70deaf3d3c647b18d659a18a74cd3e3` | Educator profile: Expertise & Skills tags, Career History, Education & Academic Credentials, Contact & Web Presence, Teaching Portfolio, `Edit Profile`, `Preview Public Profile`. |
| 43 | `Skillority — Instructor Settings` | `39b94ba3d49a4618965ca18bef34fb83` | 6-section settings: Account Information, Preferences & Language, Granular Notification Channels, Privacy & Security (2FA, active sessions), Faculty Help & Guidelines, Account Management. |

---

## 5. Company / Recruiter Screens (20)

| # | Stitch Screen Name | Screen ID | Purpose & Key UI / Interactions |
|---|---|---|---|
| 44 | `Skillority — Company Onboarding` | `f696736dfc07485e9fa060f0d68c5907` | 3-step form: Company Information, Organization Scale & Industry, Primary Recruiter & Talent Manager Details, `Complete Company Setup & Access Talent Discovery`. |
| 45 | `Skillority — Company Dashboard` | `adb6678e155f4d0bb78cf11d1b1f60f0` | Recruiter greeting, KPI cards, `Post New Opportunity`, `Search Talent Pool`, recent applications with `All`/`Unreviewed`/`Shortlisted` filters, `Save` candidate bookmark. |
| 46 | `Skillority — Company Opportunities Dashboard` | `9827f602301742728cc425d2af95e265` | Opportunities table (`Title`, `Type`, `Work Mode & Location`, `Published Date`, `Applicants`, `Status`, `Actions`), status tabs (`All`, `Published`, `Drafts`), `Export Roster`, `Post New Opportunity`. |
| 47 | `Skillority — Create Opportunity` | `ea413ccc59bd402abb391eb8dabe5984` | Multi-section job/internship form: Basic Info, Work Mode (`On-site`/`Hybrid`/`Remote`), Rich-text description, Requirements & Skills, Mentorship & Terms, Application Settings, `Save as Draft`, `Publish Opportunity`. |
| 48 | `Skillority — Opportunity Details & Applicant Overview` | `ac0428d37431429dae749043dddc9b6b` | Opportunity detail view for recruiter: Role Overview, Milestones, Skillsets, Perks, Application Funnel, Recent Submissions (`View Dossier`), `Edit Opportunity`, `Preview Student View`, `Share Listing`. |
| 49 | `Skillority — Edit Opportunity` | `58222f7b5e49475987792677ec88a620` | Edit existing opportunity form, Candidate Preview sidebar, Listing Audit Log, `Unpublish / Deactivate Listing`, `Save & Update Listing`. |
| 50 | `Skillority — Company Applications Inbox` | `0414093dae7e4292a2a9a2e5c56a66f3` | Filterable applications table (`Candidate`, `Opportunity`, `Type`, `Applied`, `Pipeline Stage`, `Internal Score`, `Contact`, `Actions`), `Export CSV`, `Evaluate`, `Review`, `Reopen`. |
| 51 | `Skillority — Application Details` | `522c04e805cb4277b4e799d929cc6207` | Applicant dossier: Profile Snapshot, Application Materials, Activity Timeline, Pipeline Stage dropdown (`New`, `Under Review`, `Shortlisted`, `Interview`, `Accepted`, `Rejected`), `Open Candidate Evaluation`, `Reject Application` modal. |
| 52 | `Skillority — Recruitment Pipeline` | `fb46176776ba41baa4b8a094780fdb91` | Kanban board by stage (`New`, `Under Review`, `Shortlisted`, etc.), filter by opportunity, `Customize Stages`, `Export CSV`, `Add Pipeline Stage`, card actions (`Evaluate`, `Triage`, `Shortlist`, `Ready for Interview`). |
| 53 | `Skillority — Candidate Evaluation` | `83f2379c0d1d460cbb0d1a9151cfce43` | Structured rubric evaluation: Technical Skills, Practical Experience, Communication & Culture, Overall Recommendation, Internal Numerical Scorecard, Evaluation Audit, `Save as Draft`, `Save Evaluation`, `Finalize & Advance Application`. |
| 54 | `Skillority — Company Talent Discovery` | `3eb2f5c7fecd4b228d7534c08d130d96` | Searchable student talent directory with multi-facet sidebar filters (Skills, Field of Study, Education Level, Location/Work Preference, Contact Status, Curriculum Milestones), list/grid toggle, `Save Candidate`, `Export Candidate Directory`. |
| 55 | `Skillority — Saved Candidates` | `17873fe924b8438686677891b98cbe71` | Saved candidate shortlist with track tabs (`All Saved`, `Frontend`, `Full-Stack`, `Design`), bulk selection, `Export Selected to CSV`, `View Profile`, `Message`, `Reach Out`, remove confirmation modal. |
| 56 | `Skillority — Student Talent Profile (Recruiter View)` | `87df27c4b32f490288c28f96b128fa12` | Recruiter view of student portfolio: Bio, Skills, Featured Projects, Education, Career Interests, `Saved to Talent Pool`, `Message Candidate`, private team note (`Save Note`). |
| 57 | `Skillority — Recruiter Messages` | `5dd9cbeca3a5468490e4cbd2295aa94a` | Recruiter inbox with tabs (`All Conversations`, `Unread`, `Applicants`, `Direct Inquiries`), search, `Mark All Read`, `Talent Profile` link, quick reply composer. |
| 58 | `Skillority — One-to-One Candidate Chat` | `4362c4e86f214eb7bfeeceb85a3014a9` | Focused 1-on-1 chat with candidate, `View Dossier`, `Talent Profile`, `Direct Video Link Coming Soon`, `Insert Cohort Rubric Update`, message formatting & attachment. |
| 59 | `Skillority — Recruiter Notifications` | `b69b05ec29424ce7b743f05cc3c75cff` | Recruiter notification feed with tabs (`All`, `Applications`, `Candidate Messages`, `Opportunities`, `Workspace & Security`), `Mark All as Read`, `Archive`. |
| 60 | `Skillority — Company Public Profile` | `1eec2f937b204086928716a4b969a604` | Editable company public profile: Banner/Logo upload, General Info, Rich-text About section, Early-Career Perks & Learning Culture, `Preview Student View`, `Save Changes`. |
| 61 | `Skillority — Recruiter Personal Profile` | `13754eabb0ab4f2b98bd58783b65e11c` | Recruiter's individual profile: Personal Identity, Professional Background, Candidate Communication Greeting, Verified Links, Active Requisitions, `Save Changes`. |
| 62 | `Skillority — Company Settings` | `e2b7ff6f55a04b5e933888086983c439` | Organization-level settings: General Organization, Notification Channels, Privacy & Talent Visibility, Recruitment Ethics Pledge, Account & Security (2FA, sessions). |
| 63 | `Skillority — Recruiter Account Settings` | `2945aec09683452a8c61da5dfb0d15e8` | Personal recruiter account settings: Identity & Credentials, Interface/Language Preferences, Notification Routing, Active Workstation Sessions (`Revoke Session`), `Sign Out`. |

---

## 6. Admin Screens (13)

| # | Stitch Screen Name | Screen ID | Purpose & Key UI / Interactions |
|---|---|---|---|
| 64 | `Skillority — Admin Dashboard` | `316092c9f24c4eef8f3e59df31189e9a` | Platform overview: Pending Administrative Tasks, Course Lifecycle Status Breakdown, Recent Platform Activity table with category filters (`All Events`, `User Registrations`, `Course Submissions`, `Security`), Quick Actions. |
| 65 | `Skillority — User Management Directory` | `e3bf0a4d9e7e4ecdaac94efba257ea20` | Searchable/filterable user table (`User`, `Account Email`, `Role`, `Status`, `Registered`, `Last Activity`, `Actions`), `Export Directory (CSV)`, `Restrict Permissions`, pagination. |
| 66 | `Skillority — User Details & Account Overview` | `db2dd2aa90954beda92fdd0f0f8028b4` | User dossier: Core Account Overview, Curriculum/Activity, Cross-Persona Inspector (Preview Sandbox), Account Activity Log, Permission & Posture, `Manage Account & Status Actions`. |
| 67 | `Skillority — User Account Management & Status Actions` | `932d501a68ed4454b7819f8832ab958d` | Governance actions form: Role & Permission review, status intervention radio options, auditable rationale textarea, Governance Audit Ledger, `Apply Status Modification`. |
| 68 | `Skillority — Course Review Dashboard` | `2e437dcbb5bf41cea9eba1dfcd8a6851` | Course moderation queue table (`Course Title & Specialization`, `Instructor`, `Category`, `Taxonomy & Chapters`, `Submission Date`, `Status`, `Action`), search & filter dropdowns. |
| 69 | `Skillority — Course Review Details` | `4cad160b23734125a55ffe8ff8f346c5` | Detailed syllabus inspection: 5-Tier Curriculum Hierarchy accordion (Chapters 0–5 Free vs 6+ Paid), Compliance Checklist, Instructor Credentials, `Export Package`, `Open Decision Interface`. |
| 70 | `Skillority — Approval / Rejection Decision Interface` | `a9573a08ec384d3ea3b969e0879404dd` | Moderation sign-off form: Decision radio (`Approve` / `Reject` / `Request Changes`), Audit Specification checklist, Workflow Notice, Curriculum Snapshot, `Confirm & Publish Course` / `Sign & Broadcast Decision`. |
| 71 | `Skillority — Platform Activity Dashboard` | `94643cbccfda4458a1a6ec5d1eb04b5e` | Activity analytics: User Registration & Role Influx Trends, Course Lifecycle Breakdown, Event Category Distribution, Recent Authorized Activity Stream table with date-range presets (`7d`/`30d`/`90d`/`Custom`). |
| 72 | `Skillority — Activity Log & Event Details` | `5a64e1f51de248b9b47cd30e57cabb26` | Detailed audit log stream + side Event Dossier (`EVT-9842`), search by Actor ID/Resource/Action, filters, `Clear All Filters`, `download`. |
| 73 | `Skillority — Reports & Analytics` | `574612a5058e42c881a3c31049d9e500` | Multi-domain analytics: User Growth & Persona Influx, Curriculum Lifecycle & Governance, Learning Activity & Progression, Community & Career Ecosystem, `Refresh Report Data`. |
| 74 | `Skillority — Admin Notifications` | `4bf6a9d91fe94aa98acdf0ec006a0194` | Governance & moderation alerts (`Course Moderation`, `Security & Governance`, `User Management`), `Mark All as Read`, `Verify Session`, `Inspect Authorization Request`. |
| 75 | `Skillority — Admin Personal Profile` | `8d6f1c252719477f9c4b791f051639c9` | Admin identity & authority model, Workstation & Session info, Recent Operational Footprint, `Save Profile Changes`, `Rotate Operational Session Token`. |
| 76 | `Skillority — Admin Account Settings` | `91b41d124d99403eac7ce258134e1c80` | Admin preferences, Administrative Security & Authentication (`Update Password`), Personal Notification Preferences, Workstation Access (`Sign Out`). |

---

## 7. Stitch Inventory Observations (Duplicates, Inconsistencies & Missing Designs)

1. **Redundant / Overlapping Screens:**
   - Company has both `Company Settings` (#26) and `Recruiter Account Settings` (#12), and both `Company Public Profile` (#70) and `Recruiter Personal Profile` (#2).
   - Admin has both `Platform Activity Dashboard` (#60) and `Activity Log & Event Details` (#27).
   - Instructor has both `Instructor Student Management Dashboard` (#4) and `Instructor Student Directory` (#30), plus two learner progress views (#41 and #23).
2. **Missing Stitch Screens (vs. Product Rules & Implemented App):**
   - **Instructor Invitation Flow (Admin Invite UI & Invite Acceptance Page):** Stitch has no dedicated Admin "Invite Instructor" screen or public `/auth/accept-invitation` screen, even though Instructor access is strictly Admin-invitation only.
   - **Language Learning & Practice:** Prompt/rules mention language learning, and Settings screens mention language preferences, but Stitch has no dedicated Language Learning/Practice screen.
   - **Career Paths / Roadmaps:** The implemented app has a full `CareerPath` & `StudentCareerGoal` subsystem (`/student/careers/paths`, `/student/careers/paths/[slug]`, `/student/careers/dashboard`, `/admin/careers`) that has no corresponding Stitch screens.
   - **Public Certificate Verification Page:** Stitch shows "Copy Shareable Link" on Final Assessment (#64), and backend has `GET /api/assessments/verify/:credentialId`, but neither Stitch nor the frontend has a dedicated public verification UI page.
3. **Visual Consistency:** All 76 screens adhere to the **Clear Horizon** design system (`Geist`, `#2563EB` primary, `#D97706` coin amber, `#F8FAFC`/`#F8F9FF` light canvas, `#FFFFFF` cards, `1px` borders, `Coming Soon` disabled pills for live video/Google Meet).
