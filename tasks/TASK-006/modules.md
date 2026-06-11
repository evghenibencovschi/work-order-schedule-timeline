## Micro-modules TASK-006: UI Polish (logo, header, scroll, dropdowns, datepicker, layout)

**Total modules:** 6
**Total estimate:** 8h 30m

> Order: independent targeted fixes first (dates, border+logo, datepicker),
> then Status dropdown, finally layout 1440px (touches navbar/header/Work Center,
> so done last on top of stabilized markup) and final scroll check.

---

### Module 1: Date formats in timeline header (day / week) [1h 30m] `[src/app/pipes]`

**Goal:** In `day` mode columns show `Jun 10 (Wed)`, in `week` mode — range `Jun 9 - Jun 15` (with correct month crossover `Jun 30 - Jul 6`). `month` unchanged.

**Files to create/modify:**
- `src/app/pipes/timeline-date.pipe.ts` — rewrite `day` and `week` branches
- `src/app/pipes/timeline-date.pipe.spec.ts` (create if applicable) — unit tests for formats

**Implementation steps:**
1. In `day` branch: assemble `MMM D` via `toLocaleDateString('en-US', { month: 'short', day: 'numeric' })` and add ` (ddd)` via `{ weekday: 'short' }`. Result: `Jun 10 (Wed)`.
2. In `week` branch: compute `end = new Date(start)`; `end.setDate(start.getDate() + 6)`. Format both as `MMM D` and join with ` - `. Result: `Jun 9 - Jun 15`.
3. Ensure `month` is unchanged.
4. (Opt.) Write spec for three formats, including month crossover.

**Verification:**
1. `npm start`, open app.
2. Timescale = Day → columns like `Jun 10 (Wed)`.
3. Timescale = Week → columns like `Jun 9 - Jun 15`; find week at month boundary → `... - Jul 6`.
4. `npm test` green.

**Dependencies:** none

---

### Module 2: Logo in navbar + remove border under header [1h 00m] `[src/assets]` `[src/app/pages]`

**Goal:** Navbar shows logo image instead of "NAOLOGIC" text; no visual border under navbar.

**Files to create/modify:**
- `src/assets/logo.png` (create) — copy from `tasks/TASK-006/attachments/logo.png`
- `src/app/pages/schedule-page/schedule-page.component.html` — replace `<span class="navbar-brand">` with `<img>`
- `src/app/pages/schedule-page/schedule-page.component.scss` — logo style; remove `border-bottom` from `.schedule-navbar`

**Implementation steps:**
1. Copy file: `tasks/TASK-006/attachments/logo.png` → `src/assets/logo.png`.
2. In template replace `.navbar-logo` content with `<img class="navbar-logo-img" src="assets/logo.png" alt="NAOLOGIC">`.
3. In scss add `.navbar-logo-img { height: 18px; width: auto; display: block; }` (logo 80×10, scales by height; adjust height visually to match 50px navbar).
4. Remove line `border-bottom: 1px solid $color-border;` from `.schedule-navbar`.
5. (Opt.) remove now-unused `.navbar-brand`.

**Verification:**
1. `npm start` → navbar shows logo image, not text.
2. No separator line under navbar.
3. Logo not distorted, vertically centered in navbar.

**Dependencies:** none

---

### Module 3: Datepicker inputs — remove grey background [0h 30m] `[src/app/components]`

**Goal:** Start Date / End Date inputs are visually identical to other form inputs (white background, same border and shadow).

**Files to create/modify:**
- `src/app/components/work-order-panel/work-order-panel.component.scss` — `.form-input[readonly]` rule

**Implementation steps:**
1. Find `.form-input[readonly] { cursor: pointer; background: $color-bg-page; }`.
2. Remove grey background: replace with white `background: $field-input-bg;` (keep `cursor: pointer`), or delete the `background` override so white background from base `.form-input` is inherited.
3. Ensure focus/border/shadow match text inputs (base `.form-input` rules already apply).

**Verification:**
1. `npm start`, open order panel (click on timeline).
2. Start Date / End Date fields are white, border/shadow same as Name field.
3. Opening calendar on click works.

**Dependencies:** none

---

### Module 4: Status dropdown — badge like on work order bar [1h 30m] `[src/app/components]`

**Goal:** Status dropdown styled like Timescale dropdown; selected value and options displayed as badge with status colors (like `.bar-badge` on bar).

**Files to create/modify:**
- `src/app/components/work-order-panel/work-order-panel.component.html` — `ng-label-tmp` + `ng-option-tmp` in Status `ng-select`
- `src/app/components/work-order-panel/work-order-panel.component.scss` — `.status-badge` styles by status

**Implementation steps:**
1. In Status `<ng-select>` add `<ng-template ng-label-tmp let-item="item">` with `<span class="status-badge status-{{item.value}}">{{ item.label }}</span>`.
2. Add `<ng-template ng-option-tmp let-item="item">` with same badge for list options.
3. In scss port badge styles from `work-order-bar.component.scss` (`.bar-badge`): import `_variables`, set `.status-badge` (height 22px, radius 5px, padding 0 8px, font 14px) and modifiers `.status-open/.status-in_progress/.status-complete/.status-blocked` with `$status-*-badge-bg/border/text`.
4. Compare dropdown container with Timescale reference (height, border) — global ng-select styles already apply; locally fix only badge and vertical centering of label if needed.

**Verification:**
1. `npm start`, open order panel.
2. Status field shows selected status as a colored badge (matches badge on bar of same status).
3. In open list each option is a badge of correct color.
4. Selecting status changes form value; saving order works.

**Dependencies:** Module 3 (same scss file — avoid conflicts, do after)

---

### Module 5: Layout Desktop HD — 1440px frame + 102px internal padding [2h 30m] `[src/app/pages]` `[src/styles]`

**Goal:** App container limited to 1440px and centered (`margin: 0 auto`); all content (navbar, heading, controls, Gantt, Work Center column) starts with 102px padding from left/right frame edge. On screens wider than 1440px — page background on sides.

**Files to create/modify:**
- `src/app/pages/schedule-page/schedule-page.component.scss` — frame + 102px paddings
- `src/styles.scss` (if needed) — `body`/wrapper background outside frame

**Implementation steps:**
1. `.schedule-page`: add `max-width: 1440px; margin: 0 auto;` (keep height 100vh). On wide screens body background visible on sides — if needed set `body { background: $color-bg-page; }` in `styles.scss`.
2. Navbar `.schedule-navbar`: change `padding: 0 24px` → `padding: 0 102px`.
3. Page-header `.schedule-page-header`: `padding: 28px 24px 0` → `padding: 28px 102px 0` (left/right = 102px).
4. Work Center column: content should start 102px from frame edge. Currently `.center-col { padding-left: 31px }`. Increase left content padding of sticky column to 102px (or add frame-padding to sticky block), preserving correct `position: sticky; left: 0` behavior. Verify right timeline zone stays aligned.
5. Timeline zone (Gantt): ensure its left edge aligns with right edge of Work Center (102px padding applies to left block; right 102px padding ensured by max-width container). Verify visually per Sketch (x=102 — start of content).
6. Verify that timeline geometry (`pxPerDay`, `totalWidth`) doesn't depend on padding changes (computed in `timeline.service`, not bound to layout).

**Verification:**
1. `npm start`, window > 1440px → content centered, background on sides, frame width 1440px.
2. Navbar, "Work Orders", controls and timeline header start 102px from left frame edge.
3. Work Center column: center text starts 102px from frame edge.
4. Right edge of content — 102px from right frame edge.
5. `npm test` green, drag-and-drop/clicks not broken.

**Dependencies:** Module 2 (same file; layout changes navbar/header, done on top of logo and removed border)

---

### Module 6: Scroll isolation from Work Center [1h 30m] `[src/app/pages]`

**Goal:** Timeline horizontal scroll doesn't move Work Center section — it stays static during left/right scrolling.

**Files to create/modify:**
- `src/app/pages/schedule-page/schedule-page.component.scss` — sticky column / overflow

**Implementation steps:**
1. Check current behavior in browser: `.sticky-left` (`position: sticky; left: 0; z-index: 10`) — on horizontal scroll column should stay in place.
2. If column still slides or bleeds through: ensure opaque background (`background: $color-bg-white`), sufficient `z-index` relative to timeline, and `border-right`. Strengthen as needed.
3. If full scroll isolation is required (Work Center completely outside scroll zone) — evaluate moving overflow-x to separate container for timeline zone only, with scroll sync between header and data rows. Apply only if sticky approach proves insufficient (desync risk — to discuss).
4. Document chosen approach in `log.md`.

**Verification:**
1. `npm start`, scroll timeline horizontally.
2. Work Center column stays static, text doesn't slide or get overlapped by bars.
3. Timeline header and rows scroll in sync.
4. Vertical scroll still works; sticky header stays at top.

**Dependencies:** Module 5 (layout changes sticky column paddings; verify scroll on top of final markup)
