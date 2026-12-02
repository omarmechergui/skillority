# Skillority — Google Stitch Complete Design Audit

**Stitch Project:** `projects/18071031776430288694` (*Duplicate of Skillority Platform Redesign*)  
**Design System:** `Clear Horizon` (`assets/25efd168ab594139b2ad000c09fdc730`)  
**Access Method:** Verified live via `StitchMCP:get_project`, `list_screens`, `list_design_systems`, and `download_file` (76/76 HTML files downloaded and parsed).

---

## 1. Verified Screen Count & Role Distribution

| Role / Area | Screen Count | Share |
|---|---:|---:|
| Public / Auth | 7 | 9.2% |
| Student | 19 | 25.0% |
| Instructor | 17 | 22.4% |
| Company / Recruiter | 20 | 26.3% |
| Admin | 13 | 17.1% |
| **Total** | **76** | **100.0%** |

All 76 screens are `DESKTOP` (`2560px` width, heights `2048px–7816px`) and follow the Clear Horizon light-only SaaS design system (`Geist` + `JetBrains Mono`, `#2563EB` primary, `#D97706` coin amber, `#F8FAFC`/`#F8F9FF` canvas, `#FFFFFF` cards, `1px` `#E2E8F0` borders).

*(Full per-screen metadata, headings, nav items, buttons, inputs, tables, and keywords are cataloged in [STITCH_SCREEN_INVENTORY.md](file:///c:/Users/USER/Desktop/skillority/docs/product/feature-parity/STITCH_SCREEN_INVENTORY.md).)*

---

## 2. Design System Audit (Clear Horizon)

- **Typography:** `Geist` (`display` 36px/700, `headline-lg` 28px/700, `headline-md` 22px/600, `headline-sm` 18px/600, `body-lg` 15px/400, `body-md` 14px/400, `caption` 13px, `micro` 12px) + `JetBrains Mono` for code.
- **Colors:** Light-only; Canvas `#F8FAFC`, Surface `#FFFFFF`, Primary `#2563EB` (hover `#1D4ED8`, light `#EFF6FF`), Secondary/Coins `#D97706` / `#FEF3C7`, Success `#15803D` / `#DCFCE7`, Warning `#B45309` / `#FEF3C7`, Error `#B91C1C` / `#FEE2E2`.
- **Disabled / Roadmap Pattern:** `50%` opacity + `Coming Soon` pill (used for Google Meet / Live Study Rooms / Office Hours).

---

## 3. Design Gaps, Overlaps & Inconsistencies Identified in Stitch

1. **Redundant / Overlapping Screens:**
   - Company has both `Company Settings` (#26) and `Recruiter Account Settings` (#12), plus `Company Public Profile` (#70) and `Recruiter Personal Profile` (#2).
   - Admin has both `Platform Activity Dashboard` (#60) and `Activity Log & Event Details` (#27).
   - Instructor has two student list views (#4, #30) and two learner progress views (#41, #23).
2. **Missing Workflow Screens in Stitch (Required by Product Rules):**
   - **Instructor Invitation Flow:** No Admin "Invite Instructor" screen and no public "Accept Instructor Invitation" screen, even though Instructor access is Admin-invitation only.
   - **Public Certificate Verification:** Final Assessment (#64) has "Copy Shareable Link", but Stitch has no public verification page.
   - **Language Learning / AI Practice:** Mentioned in product requirements, but no dedicated Stitch screen exists.
   - **Mobile Viewports:** All 76 screens are `2560px` desktop; no mobile (`390px`) Stitch artboards exist.
3. **Icon Font Mismatch:** Stitch HTML prototypes use Material Symbols (`arrow_forward`, `monetization_on`), whereas the Clear Horizon spec and production app use **Lucide** icons.
