# Implementation Plan — TASK-006

## Goal

A series of targeted UI fixes for the work order scheduler: logo in header,
remove border under navbar, improve date readability (day/week), isolate
horizontal scroll from Work Center section, style Status dropdown with
badge, remove grey datepicker input background and adapt layout to Desktop
HD (1440px frame, centering, 102px internal padding).

## Blocker Status

**No blockers.** Logo provided: `tasks/TASK-006/attachments/logo.png`
(PNG 80×10 px, monochrome wordmark). "Wait for file" step from brief is closed.

## Affected Files

| File | What changes | Item |
|---|---|---|
| `src/assets/logo.png` (create) | copy of logo from attachments | Item 1 |
| `src/app/pages/schedule-page/schedule-page.component.html` | `<img>` logo instead of text; frame wrapper for layout | Items 1, 8 |
| `src/app/pages/schedule-page/schedule-page.component.scss` | logo styles; remove `border-bottom` from navbar; layout 1440px + 102px; scroll isolation | Items 1, 2, 5, 8 |
| `src/app/pipes/timeline-date.pipe.ts` | day format `MMM D (ddd)`; week `MMM D - MMM D` | Items 3, 4 |
| `src/app/components/timeline-header/timeline-header.component.html` | (opt.) only if column markup changes — pipe is sufficient | Items 3, 4 |
| `src/app/components/work-order-panel/work-order-panel.component.html` | `ng-label-tmp` + `ng-option-tmp` with badge in Status | Item 6 |
| `src/app/components/work-order-panel/work-order-panel.component.scss` | status badge styles in dropdown; fix `readonly` datepicker background | Items 6, 7 |

## Key Architecture Decisions

### Item 1 — Logo
Navbar is rendered in `schedule-page.component.html` (not in `app.component`, which
only contains `<router-outlet>`). Replace `<span class="navbar-brand">NAOLOGIC</span>`
with `<img class="navbar-logo-img" src="assets/logo.png" alt="NAOLOGIC">`. Logo is
small (80×10) — set `height` to match navbar height (~16–20px), `width: auto`.

### Item 2 — Border under header
`border-bottom: 1px solid $color-border` on `.schedule-navbar` (schedule-page.scss).
Simply remove this rule. `.schedule-page-header` border stays (it's a different
divider, not "under the page header" in the navbar sense). **Decision:** remove
border only from `.schedule-navbar`.

### Item 3 — Day format
Current: `weekday short + day` → "Wed 10". New: `MMM D (ddd)` → "Jun 10 (Wed)".
Implementation via `toLocaleDateString('en-US', { month:'short', day:'numeric' })`
+ manual assembly `(${weekday})`. No new dependencies needed (moment/date-fns not required).

### Item 4 — Week format
Current: start of week only "Jun 9". New: range "Jun 9 - Jun 15".
End of week = start + 6 days. **Month crossover handled:** both dates
formatted independently → "Jun 30 - Jul 6" works automatically.
Week column = 7 days (see `colWidthPx` in timeline-header).

### Item 5 — Scroll isolation for Work Center
Current structure: `.schedule-scroll` (overflow-x: auto) → inside flex rows where
`.sticky-left` (Work Center) has `position: sticky; left: 0`. Sticky already visually
holds the column during horizontal scroll. Brief issue — scroll bar/gesture "touches"
Work Center. **Decision:** sticky mechanism is correct; strengthen — ensure `.sticky-left`
has opaque background and `z-index` above timeline (already z-index:10), and column doesn't
slide. If behavior is still undesirable, alternative is to isolate overflow-x on a separate
right timeline-only container. But this breaks header/row scroll sync. **Choose:** keep single
scroll container + sticky (minimal risk), verify visually in browser. Developer confirms.

### Item 6 — Status dropdown with badge
Status is already `ng-select`. Add `ng-label-tmp` (selected value) and
`ng-option-tmp` (list options) with badge matching `.bar-badge` from
work-order-bar: colors from `_variables.scss` (`$status-*-badge-bg/text`).
Styles — locally in `work-order-panel.component.scss` (badge by class
`status-{{value}}`). Template reference — `timescale-selector` `ng-label-tmp`.

### Item 7 — Datepicker inputs
Grey background comes from rule `.form-input[readonly] { background: $color-bg-page }`
(#f7f9fc). Datepicker inputs have `readonly` attribute. **Decision:** remove grey
background from readonly inputs (restore `background: $field-input-bg` = #fff),
keeping `cursor: pointer`. Calendar styling in `styles.scss` untouched.

### Item 8 — Layout Desktop HD 1440px
- Root app container — `.schedule-page` (height 100vh, flex column).
- **Decision:** add outer frame `max-width: 1440px; margin: 0 auto` to
  `.schedule-page`. On screens wider than 1440 — frame centers, page background on sides.
- **Internal 102px padding** applied to: navbar (padding 0 102px), page-header
  (padding-left/right 102px), and sticky Work Center column. Currently center-col
  has `padding-left: 31px` (Sketch x=133 from x=102). To make Work Center text start
  at 102px from frame edge — add 102px left to `.sticky-left` content.
  center-col width (382px) — fixed by Sketch; adding 102px padding increases total
  left block width → verify that timeline geometry (totalWidth, pxPerDay) doesn't depend
  on this (it doesn't — center-col is a separate flex item).
- **Open question (screens < 1440):** **Analyst decision** — `max-width: 1440px`
  (not fixed `width`), so on narrow screens frame shrinks, horizontal scroll appears
  inside timeline as now. No side clipping.
  Left/right 102px padding kept on narrow screens (it's part of frame design).

## Resolved Open Questions from task.md

| Question | Resolution |
|---|---|
| Layout on screens < 1440px | `max-width: 1440px` (not `width`); frame shrinks, scroll inside timeline |
| End-of-week crossing month | Handled: both dates formatted independently → "Jun 30 - Jul 6" |
| Logo | Already provided (`attachments/logo.png`), blocker cleared |
| 102px vs Work Center width | center-col is separate flex item; add 102px left to sticky-col content, timeline geometry unaffected |

## Expected Result

All 8 acceptance criteria from `task.md` satisfied; `npm test` without regressions;
visually consistent UI (logo, uniform inputs, readable dates, centered 1440px frame with 102px padding).
