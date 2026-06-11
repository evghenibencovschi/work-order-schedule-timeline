# Development Log TASK-002

### Module 1: Bootstrap + ngb-datepicker base [src/styles]
**Status:** ✅ Accepted
**Time:** ~20m

#### What was done
- Installed `bootstrap@5.3.8` via `npm install`
- Created `src/styles/_bootstrap-partial.scss` with minimal set: functions, variables, mixins, reboot, dropdown
- Added `stylePreprocessorOptions: { includePaths: ['node_modules'] }` to `angular.json` — without it SCSS couldn't find bootstrap
- Added `@import 'styles/bootstrap-partial'` as first import in `styles.scss`

#### Changed files
- `package.json` — added `bootstrap ^5.3` dependency
- `angular.json` — added `stylePreprocessorOptions.includePaths: ["node_modules"]`
- `src/styles/_bootstrap-partial.scss` — new file
- `src/styles.scss` — added bootstrap-partial import first

#### How to verify
1. `ng build` → compiles without errors ✅
2. Open app, create panel → click Start Date → popup with ngb-datepicker
3. Click `···` on bar → "Edit / Delete" dropdown visible

#### Decisions and deviations
- `node_modules/` prefix in paths doesn't work without includePaths — added via angular.json (standard Angular way)
- After user feedback: expanded bootstrap-partial — added `variables-dark`, `maps`, `utilities`, `root`, `buttons` (Bootstrap 5.3 requires full chain; without `buttons` ngb-datepicker renders days without `.btn` styles)

---

### Module 2: Design Tokens (exact from Sketch) [src/styles]
**Status:** ✅ Accepted
**Time:** ~15m

#### What was done
- Full rewrite of `src/styles/_variables.scss` with exact Sketch values
- New tokens: bar/badge statuses, layout (navbar 50px, col 382px, row 48px, panel 591px), bar (38px, r=8px), badge (22px, r=5px), brand colors, buttons, form fields
- Added legacy aliases for backward compatibility (`$status-open-bg` etc.)
- Updated `:root` in `styles.scss` — added new CSS variables: `--color-brand`, `--color-today`, `--color-dark`, `--color-heading`, `--color-secondary`, `--color-bg-hover`, `--btn-primary-bg`

#### Changed files
- `src/styles/_variables.scss` — full rewrite
- `src/styles.scss` — extended `:root` block

#### How to verify
1. `ng build` → no errors ✅
2. DevTools → `:root` contains `--color-brand: #3e40db`
3. DevTools → rows 48px height, left column 382px (after module 3)

---

### Module 3: Layout — Header, Logo, Work Orders title + indicator [src/app/pages]
**Status:** ✅ Accepted
**Time:** ~25m

#### What was done
- HTML: replaced `.schedule-toolbar` with `<header class="schedule-navbar">` (h=50px) + `.schedule-page-header` with `<h1>Work Orders</h1>` and timescale selector on right
- SCSS: full replacement — navbar 50px, page-header with h1 24px/500/`#030929`, center-col-width 382px, row-height 48px, header-height 33px, today-line color `#5659ff` (1px), backdrop `rgba(247,249,252,0.5)`, hover row `#eef0ff`, Work Center padding-left 31px
- TS: `CENTER_COL_WIDTH` updated 220→382; `todayLineLeft` — day: exact position, week/month: snap to start of current column
- `angular.json`: `stylePreprocessorOptions.includePaths` extended to `['src', 'node_modules']` — so components can `@import 'styles/variables'`

#### Changed files
- `src/app/pages/schedule-page/schedule-page.component.html`
- `src/app/pages/schedule-page/schedule-page.component.scss`
- `src/app/pages/schedule-page/schedule-page.component.ts`
- `angular.json`

#### How to verify
1. App: top navbar with "NAOLOGIC" (blue), below "Work Orders" h1 24px
2. Rows 48px height, left column 382px
3. Today line: thin 1px blue line; in month/week view — at start of current column
4. Hover over row — light blue background `#eef0ff`
5. `ng build` → no errors ✅

---

### Module 4: Work Order Bars — text badge, exact sizes [src/app/components/work-order-bar]
**Status:** ✅ Accepted
**Time:** ~20m

#### What was done
- HTML: badge moved after name, replaced dot-circle with text `{{ statusLabel }}`; `···` button — three separate `<span class="dot">`
- SCSS: height 38px (was 44px), top 5px (was 10px), border-radius 8px, font 14px CircularStd-Book; badge h=22px r=5px with colors by status; button — grey square 24×24 r=5px
- Deviation from plan: CSS class `status-in_progress` (underscore), not `status-in-progress` — model uses underscore

#### Changed files
- `src/app/components/work-order-bar/work-order-bar.component.html`
- `src/app/components/work-order-bar/work-order-bar.component.scss`

#### How to verify
1. Each bar: name on left, text badge on right (Open / In Progress / Complete / Blocked)
2. Bar height ≈ 38px, top 5px (DevTools)
3. Status colors per Sketch (open — cyan, in_progress — blue/purple, complete — green, blocked — yellow)
4. `···` button — grey square 24×24, 3 dots

#### Post-review fixes
- Rolled back badge colors (badge was not at fault)
- Open bar background: `rgba(101,112,255,0.1)` → `#f2feff` (exact Sketch value)
- Open bar border: `#c3c7ff` → `#cefbff` (exact Sketch value)

---

### Module 5: Timescale Selector redesign → dropdown [src/app/components/timescale-selector]
**Status:** ✅ Accepted
**Time:** ~20m

#### What was done
- HTML: Day/Week/Month buttons replaced with `ngbDropdown` with template `Timescale | Month ▼`
- TS: added NgbDropdown* imports and `currentLabel` getter
- SCSS: today-btn h=25px, timescale-toggle h=25px (label grey + value blue `#3e40db`), dropdown menu with active style

#### Changed files
- `src/app/components/timescale-selector/timescale-selector.component.html`
- `src/app/components/timescale-selector/timescale-selector.component.scss`
- `src/app/components/timescale-selector/timescale-selector.component.ts`

#### How to verify
1. Timescale selector shows `Timescale | Week ▼` (or Day/Month)
2. Click → dropdown with 3 options, current highlighted
3. Select option → timeline changes view
4. `[Timescale | Week ▼]  [Today]` — dropdown on left, Today on right

---

### Module 6: Create/Edit Panel — sizes, buttons, subtitle [src/app/components/work-order-panel]
**Status:** ✅ Accepted
**Time:** ~20m

#### What was done
- HTML: panel header reworked — title "Work Order Details" (20px/500/#2f3059) + subtitle (16px/400/#687196) on left, Cancel/Create|Save buttons on right in header; removed close-btn and `.panel-actions` at bottom; added `.panel-divider`
- SCSS: width 591px, softer box-shadow (0.08), buttons h=32px r=7px (#5659ff primary / white secondary), fields h=38px border #d8dceb r=5px, form-label color #687196

#### Changed files
- `src/app/components/work-order-panel/work-order-panel.component.html`
- `src/app/components/work-order-panel/work-order-panel.component.scss`

#### How to verify
1. Open Create panel: width ~591px (DevTools)
2. Title "Work Order Details" (20px dark blue), grey subtitle below
3. Cancel / Create buttons in top right corner of header (h=32px)
4. Divider under header, form fields h=38px with border #d8dceb

---

### Module 7: Timeline header badge + ng-select + ngb-datepicker [src/app/components] [src/styles]
**Status:** ✅ Accepted
**Time:** ~25m

#### What was done
- Timeline header HTML: added `.col-current-badge` with `*ngIf="col.isToday"` above label; class `is-today` → `is-current`
- Timeline header TS: added `indicatorLabel` getter ("Today" / "Current week" / "Current month"); added `NgIf` to imports
- Timeline header SCSS: `is-current` bg `#d4d7ff`, badge absolutely positioned top=3px, h=20px, r=5px, bg `#d4d7ff`, text `#3e40db`; col-label 14px/400/#687196, no uppercase
- `styles.scss`: ng-select overrides (h=38px, border #d8dceb, r=5px, dropdown row 28px, hover #f1f3f8, selected #d8dceb); ngb-datepicker overrides (r=8px, shadow, header bg #f7f9fc, selected day #5659ff, weekday italic off)

#### Changed files
- `src/app/components/timeline-header/timeline-header.component.html`
- `src/app/components/timeline-header/timeline-header.component.ts`
- `src/app/components/timeline-header/timeline-header.component.scss`
- `src/styles.scss`

#### How to verify
1. Timeline header: labels "Jun 2025" in normal case, 14px, grey; current column with bg #d4d7ff
2. Badge "Today" / "Current week" / "Current month" above current column
3. ng-select in form: h=38px, border #d8dceb, dropdown rows 28px
4. ngb-datepicker: white popup with r=8px, shadow, selected date blue #5659ff
