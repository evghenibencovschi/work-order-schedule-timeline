## Code Review: TASK-002 — Pixel-Perfect UI: full Sketch design compliance

**Date:** 2026-06-10
**Branch:** master
**Files changed:** 19 (app + styles) · **Lines:** +650 / −277 (excluding tasks/)

---

### Summary

Full UI polish across all 7 modules: Sketch design tokens, Bootstrap partial, reworked layout, updated bars/badges/panel/timescale-selector, ng-select and ngb-datepicker styles. Code is clean, architectural decisions are justified and documented.

---

✅ **What's good:**

- All tokens extracted to `_variables.scss` — single point of change; components import variables, no hardcoded hex
- Standalone components throughout, no subscriptions (uses `async` pipe, `inject()`)
- No `console.log`, `debugger`, `TODO/FIXME`, commented-out code (confirmed via grep)
- Cancelled attempt (revert open-badge) rolled back cleanly — no artifacts
- `ng-select` / `ngb-datepicker` overrides correctly placed in global `styles.scss`, not via `::ng-deep` in components
- Bar menu button (`···`) visible only on hover — UX polish beyond requirements
- `todayLineLeft` snap for week/month — correct logic with documentation in log.md
- `colWidthPx` in timeline-header uses native `Date` for accurate days-in-month count
- `overflow: hidden` on `ngb-datepicker` + `border-radius: 8px` — popup without protruding corners

---

### Issues

#### 🔴 Critical (None)

#### 🟡 Important (None)

#### 🔵 Recommendations (3)

1. **`_variables.scss:70` — duplicate `$color-bg-white` declaration**
   Variable declared on line 46 and again on line 70 in the legacy-aliases block. The second `$color-bg-white: #ffffff` is a no-op (SCSS overwrites without error), but creates confusion. Can remove the duplicate line from the legacy block.

2. **`schedule-page.component.scss:3-5` — local re-declarations of variables**
   `$center-col-width`, `$row-height`, `$header-height` redeclared locally even though the file already imports `_variables.scss` (which has the same values). The `// Sketch exact` comments are helpful, but the duplication is redundant.

3. **`timescale-selector.component.html:6` — inline fill in SVG**
   `fill="#5659ff"` hardcodes brand blue. Minor — acceptable for a static icon, but ideally `fill="currentColor"` + `color: $color-brand-blue` on `.ts-arrow` in SCSS.

---

### Task Compliance

- [x] Circular Std font applied everywhere (`$font-base` in all components)
- [x] Header contains logo area (`schedule-navbar` + `.navbar-brand`, color `$color-brand-primary`)
- [x] Bar and badge status colors exactly match Sketch (all 4 statuses, 2 layers each)
- [x] Spacing: left column 382px, rows 48px, header 33px, padding-left 31px
- [x] ng-select dropdown styled per Sketch (h=38px, r=5px, hover #f1f3f8, selected #d8dceb)
- [x] ngb-datepicker displays correctly (r=8px, shadow, blue selected, no italic weekday)
- [x] Buttons: h=32px, r=7px, primary #5659ff / secondary white
- [x] No extra functionality (CRUD and business logic untouched)

---

### Verdict

✅ **Ready for PR**

🔵 recommendations — cosmetic, not blocking merge.

---

## PR Description

### Title

```
feat(ui): pixel-perfect design polish matching Naologic Sketch mockup
```

### Body

```markdown
## What was done

- Connected Bootstrap 5 SCSS partial (dropdown + datepicker only) via `_bootstrap-partial.scss`
- Rewrote design tokens in `_variables.scss` — exact Sketch values: status colors, layout (navbar 50px, left-panel 382px, row 48px, panel 591px), typography
- Reworked page layout: navbar (NAOLOGIC logo) + page-header (Work Orders h1) + timeline scroll area
- Work Order Bars: height 38px, text status badge (Open/In Progress/Complete/Blocked), `···` menu shows only on hover
- Timescale Selector: buttons replaced with `ngbDropdown` styled as `Timescale | Week ▼` + Today button
- Create/Edit Panel: width 591px, Work Order Details heading (20px) + subtitle (16px), buttons in header, backdrop doesn't darken background
- Timeline header: "Today / Current week / Current month" badge (bg #d4d7ff, text #3e40db) pinned to bottom of header
- `styles.scss`: global ng-select and ngb-datepicker overrides exactly per Sketch
- `todayLineLeft`: day — exact position, week/month — snap to start of current column

## Affected files

- `src/styles/` — bootstrap-partial, variables, styles.scss
- `src/app/pages/schedule-page/` — html, scss, ts
- `src/app/components/work-order-bar/` — html, scss
- `src/app/components/work-order-panel/` — html, scss
- `src/app/components/timescale-selector/` — html, scss, ts
- `src/app/components/timeline-header/` — html, scss, ts
- `angular.json` — stylePreprocessorOptions.includePaths

## How to test

1. `npm start` → open http://localhost:4200
2. Compare with Sketch: navbar NAOLOGIC (blue), "Work Orders" h1, rows 48px, left column 382px
3. Verify bars show text badge on right (Open/In Progress/Complete/Blocked)
4. Hover on bar → `···` button appears, click → Edit/Delete dropdown
5. Timescale Selector: dropdown `Timescale | Week ▼`, click → 3 options, switching changes timeline
6. Click on row → panel opens (width ~591px), heading "Work Order Details", buttons in header
7. ng-select in panel: dropdown rows 28px, hover grey, selected bluish
8. Date field → ngb-datepicker popup with border-radius and shadow, selected date blue

## Related task

- Local task: `tasks/TASK-002/task.md`
```
