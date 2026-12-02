# Skillority — Visual & UX Parity Report

**Reference Design System:** Clear Horizon (`Stitch` project `18071031776430288694` / `assets/25efd168ab594139b2ad000c09fdc730`)  
**Codebase Baseline:** `frontend/tailwind.config.js`, `frontend/src/app/globals.css`, `frontend/src/app/layout.jsx`, `frontend/src/components/layout/DashboardShell.jsx`, `frontend/src/components/ui/*`

---

## 1. Design System Token Parity (Clear Horizon)

| Token / Rule | Stitch Clear Horizon Spec | Implemented Application | Status |
|---|---|---|---|
| **Color Mode** | Light-only (`#F8FAFC` / `#F8F9FF` canvas, `#FFFFFF` cards) | `globals.css:5-8` (`--background: #F8FAFC`, `--foreground: #0F172A`), `tailwind.config.js:10-46` | **FULL** |
| **Primary Accent** | `#2563EB` (hover `#1D4ED8`, soft `#EFF6FF`) | `tailwind.config.js:15-20` (`#2563EB`, `#1D4ED8`, `#EFF6FF`) | **FULL** |
| **Coin / Secondary Accent** | `#D97706` (Amber 600), soft `#FEF3C7`, text `#B45309` | `tailwind.config.js:36-40` (`secondary: #D97706`, `light: #FEF3C7`, `dark: #B45309`) | **FULL** |
| **Status Colors** | Success `#15803D`, Warning `#B45309`, Error `#B91C1C` | `tailwind.config.js:21-35` | **FULL** |
| **Typography** | `Geist` sans-serif + `JetBrains Mono` / `Geist Mono` | `layout.jsx:1-2,19` (`GeistSans`, `GeistMono`), `tailwind.config.js:48-51` | **FULL** |
| **Border Radius** | Cards `12px`, Buttons/Inputs `8px`, Pills `9999px` | `tailwind.config.js:52-57` (`DEFAULT: 12px`, `md: 8px`, `sm: 6px`) | **FULL** |
| **Iconography** | Lucide Icons (clean stroke icons) | `lucide-react` used consistently across `DashboardShell.jsx` & pages (Stitch HTML uses Material Symbols font; app correctly translates to Lucide) | **FULL** |
| **Anti-Noise Rule** | No heavy gradients, no glassmorphism, crisp `1px` borders | Generally followed; minor exception in `assessment/page.jsx:330` (dark gradient certificate card `bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950`) | **PARTIAL** |

---

## 2. Layout, Navigation & Shell Parity

1. **DashboardShell (`frontend/src/components/layout/DashboardShell.jsx`):**
   - Implements responsive sidebar + top header bar, mobile drawer (`mobileMenuOpen`), Coins balance pill for Students (synced via `skillority:wallet-updated` custom event), and role-aware navigation from `navigationConfig.js`.
   - **Gap — Student Top Nav vs Sidebar:** Stitch Student screens (#37, #42, #61) use a clean top-bar navigation (`Dashboard`, `Learn`, `Career`, `Community`, `Chat`) with a persistent Coins pill and profile menu, whereas the implemented `DashboardShell` uses a left sidebar for all 4 roles. Functionally clear, but structurally different from Stitch's Student layout.
   - **Gap — Broken Instructor Sidebar Link:** `navigationConfig.js:45` links `Assessments` to `/instructor/assessments`, which has **no `page.jsx`** (404).
   - **Gap — Role-Switch Dropdown:** Clear Horizon specifies an instant role-switch dropdown when multi-role permissions exist; `DashboardShell` displays a single role badge/title without a switcher (each `User` currently has a single `Role` enum in Prisma).

2. **"Coming Soon" Disabled Pattern:**
   - Clear Horizon specifies `50%` opacity + `Coming Soon` pill for upcoming features (e.g., Google Meet / Live Study Rooms).
   - Implemented in `student/dashboard/page.jsx:392` and `student/community/page.jsx:623`.
   - Missing on `student/messages/page.jsx` (`1-on-1 Office Hours Coming Soon` from Stitch #44) and `company/messages/page.jsx` (`Direct Video Link Coming Soon` from Stitch #16).

---

## 3. Interaction & State Feedback Parity

| UX Dimension | Stitch Specification | Application Reality |
|---|---|---|
| **Loading States** | Skeletons / spinners on async panels | `LoadingState.jsx` and `Skeleton.jsx` exist and are used on wired pages; static/unwired pages render instant hardcoded data with no loading state. |
| **Empty States** | Clear empty-state card with single primary CTA (`EmptyState.jsx`) | Used well on wired pages (`student/learn`, `student/progress`, `company/applications`); missing on static pages. |
| **Error States** | Inline alert banner with retry (`#B91C1C` / `#FEE2E2`) | Implemented on wired Student/Course/Wallet/Career pages; absent on static pages. |
| **Success Feedback** | Toast / inline confirmation banner | Implemented on Wallet claims, Quiz/Assessment submit, Course submit, Profile save. **Misleading success feedback** on `auth/verify-email/page.jsx` (fake timer) and `instructor/courses/[id]/assessment/edit/page.jsx` (local-only save toast). |
| **Search & Filters** | Global header search bar + page-level facet filters | Global header search in `DashboardShell` is present visually; page-level search/filters work on `student/learn`, `student/careers`, `admin/users`, `instructor/students`. |
| **Tables & Pagination** | Clear Horizon tables with pagination (`Previous`, `1..N`, `Next`) | `Table.jsx` and `Pagination.jsx` exist; pagination is wired on `admin/users` and `courses`, while several company/admin tables are static. |
| **Accessibility** | High contrast (`#0F172A` on `#FFFFFF`/`#F8FAFC`), 44px touch targets, semantic labels | `Button.jsx` and `Input.jsx` follow clean sizing and focus rings (`focus:ring-primary`), though several icon-only buttons on static pages lack `aria-label`. |
