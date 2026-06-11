# Development Log TASK-006

### [review-fixes] Fixing blockers after review
**Status:** ✅ Accepted
**Time:** ~20 min

#### What was done
- `schedule-page.component.scss`: added `max-width: 1440px; margin: 0 auto` to `.schedule-page` — 1440px centering restored (acceptance criterion closed)
- `styles.scss`: added `background: $color-bg-page` on `body` — side areas outside frame get page background
- `work-order-bar.component.ts`: removed `NgbTooltip` from imports and `get dateRange()` getter — were added during tooltip feature development that was never merged into the template
- `work-order-bar.component.html`: removed `placement="top auto"` and `container="body"` attributes without `[ngbTooltip]` directive
- `styles.scss`: removed `.wo-tooltip` block — CSS with no consumer
- `work-order-bar.component.spec.ts`: removed `dateRange contains separator arrow` test for removed getter
- `work-order.service.ts:21`: removed stale comment about `generateLargeTestOrders` (function removed in previous commit)

#### Why module 5 was reverted earlier
Commit `ffa5ba0` removed max-width and margin: 0 auto without explicit explanation. Likely during the first attempt (commit `6470fc1`) centering conflicted with per-element 102px padding (navbar, header, center-col) — total padding was doubled. Current solution is correct: `padding-left: 102px` applied to `.schedule-page` (once for everything), `max-width + margin: auto` for frame centering.

#### Why ng-option-tmp was removed (module 4)
Commit `4572de3` removed `ng-option-tmp` (badge in list options) — badge in the open list took 8px padding left/right and looked bulky at 32px option height. Kept only `ng-label-tmp` (badge in the field when dropdown is closed) — satisfies acceptance criterion from task.md ("selected status is shown as badge").

---

### Module 6: Scroll isolation from Work Center [src/app/pages]
**Status:** ✅ Accepted
**Time:** ~10 min (analysis)

#### What was done
- Code was not changed — `position: sticky; left: 0` already correctly isolates Work Center from horizontal scroll
- Confirmed all sticky conditions are met: opaque background `$color-bg-white`, `z-index: 10`, scrolling-ancestor — `.schedule-scroll` with `overflow-x: auto`
- `border-left` added in previous commit — clear visual separator

#### Changed files
- none (mechanism was already correct)

#### How to verify
1. `npm start`, scroll timeline horizontally
2. Work Center column stays in place, text doesn't slide
3. Timeline bars don't bleed through Work Center on scroll

#### Decisions and deviations
- Alternative (move overflow-x to separate timeline container) was not needed — sticky approach is sufficient

---

### Module 5: Layout 1440px + 102px padding [src/app/pages] [src/styles]
**Status:** ✅ Accepted
**Time:** ~15 min

#### What was done
- `schedule-page.component.scss`: `.schedule-page` → `max-width: 1440px; margin: 0 auto;`
- `schedule-page.component.scss`: `.schedule-navbar` → `padding: 0 102px`
- `schedule-page.component.scss`: `.schedule-page-header` → `padding: 28px 102px 0`
- `schedule-page.component.scss`: `.center-col` → `padding-left: 102px` (was 31px)
- `styles.scss`: `body { background: $color-bg-page; }` — background on frame sides on wide screens

#### Changed files
- `src/app/pages/schedule-page/schedule-page.component.scss`
- `src/styles.scss`

#### How to verify
1. `npm start`, window > 1440px → frame centered, page background on sides
2. Navbar, heading, Work Center start 102px from left frame edge
3. Timeline geometry unchanged (pxPerDay, totalWidth)

---

### Module 4: Status dropdown — status badge [src/app/components]
**Status:** ✅ Accepted
**Time:** ~15 min

#### What was done
- `work-order-panel.component.html`: added `ng-label-tmp` and `ng-option-tmp` to Status `ng-select` — selected value and options displayed via `<span class="status-badge status-{{item.value}}">` 
- `work-order-panel.component.scss`: added standalone `.status-badge` styles with modifiers `.status-open / .status-in_progress / .status-complete / .status-blocked` — colors from `$status-*-badge-bg/border/text`

#### Changed files
- `src/app/components/work-order-panel/work-order-panel.component.html`
- `src/app/components/work-order-panel/work-order-panel.component.scss`

#### How to verify
1. `npm start`, open order panel
2. Status field shows selected status as colored badge
3. In open list each option is a badge of correct color
4. Selecting status changes form value; saving works

#### Decisions and deviations
- Badge styles extracted as standalone (`.status-badge.status-*`), not via parent context like `.bar-badge` — otherwise in `ng-option` there's no parent `.status-*` element

---

### Module 3: Datepicker inputs — remove grey background [src/app/components]
**Status:** ✅ Accepted
**Time:** ~5 min

#### What was done
- `work-order-panel.component.scss`: removed `background: $color-bg-page` from `.form-input[readonly]` rule — date inputs now inherit white background from base `.form-input`; `cursor: pointer` kept

#### Changed files
- `src/app/components/work-order-panel/work-order-panel.component.scss`

#### How to verify
1. `npm start`, open order panel
2. Start Date / End Date fields are white, border/shadow same as Name field
3. Opening calendar on click works

---

### Module 2: Logo in navbar + remove border under header [src/assets] [src/app/pages]
**Status:** ✅ Accepted
**Time:** ~10 min

#### What was done
- `src/assets/logo.png` — copied from `tasks/TASK-006/attachments/logo.png`
- `schedule-page.component.html` — `<span class="navbar-brand">` replaced with `<img class="navbar-logo-img">`
- `schedule-page.component.scss` — removed `border-bottom` from `.schedule-navbar`; removed unused `.navbar-brand`; added `.navbar-logo-img { height: 18px; width: auto; display: block; }`

#### Changed files
- `src/assets/logo.png` — new file
- `src/app/pages/schedule-page/schedule-page.component.html` — img instead of span
- `src/app/pages/schedule-page/schedule-page.component.scss` — removed border-bottom, added logo styles

#### How to verify
1. `npm start` → navbar shows logo image, not text
2. No separator line under navbar
3. Logo not distorted, vertically centered in navbar

#### Decisions and deviations
- Logo height 18px — matched to 50px navbar; original PNG 80×10px scales proportionally

---

### Module 1: Date formats in timeline header (day / week) [src/app/pipes]
**Status:** ✅ Accepted
**Time:** ~20 min

#### What was done
- `timeline-date.pipe.ts`: `day` branch rewritten to `Jun 10 (Wed)` format — `MMM D` + `(ddd)` via two `toLocaleDateString` calls
- `timeline-date.pipe.ts`: `week` branch rewritten to range `Jun 9 - Jun 15`; `end = start + 6 days`, month crossover works correctly (both dates formatted independently)
- `angular.json`: added `stylePreprocessorOptions.includePaths` for `test` target (pre-existing bug, was blocking Karma runs) — 58/58 SUCCESS

#### Changed files
- `src/app/pipes/timeline-date.pipe.ts` — new day/week formats
- `angular.json` — added `stylePreprocessorOptions` to `test` target

#### How to verify
1. `npm start`, Timescale = Day → columns like `Jun 10 (Wed)`
2. Timescale = Week → columns like `Jun 9 - Jun 15`; week at month boundary → `Jun 30 - Jul 6`
3. `npm test` — 58 SUCCESS

#### Decisions and deviations
- Pre-existing: `angular.json` was missing `stylePreprocessorOptions` for `test` target — all SCSS imports broke Karma. Fixed within this module (otherwise test verification was impossible).
