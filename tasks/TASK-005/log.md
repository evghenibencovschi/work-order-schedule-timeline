# Implementation Log TASK-005

## Developer Session — 2026-06-10

---

### Module 1: TimescaleSelector → ng-select [`src/app/components`]
**Status:** ✅ Accepted
**Time:** ~20 min

#### What was done
- Removed `NgbDropdown, NgbDropdownToggle, NgbDropdownMenu, NgbDropdownItem` from component imports
- Added `FormsModule, NgSelectModule` to imports
- Removed `currentLabel()` getter (no longer needed — ng-select displays label itself)
- HTML: replaced entire `<div ngbDropdown>` block with `.timescale-control` with `<span class="ts-label">` + `<ng-select>`
- SCSS: removed `.timescale-toggle`, `.ts-value`, `.ts-arrow`, `.timescale-menu` styles; added `.timescale-control` with `::ng-deep` overrides for inner ng-select elements (height 23px, no border/box-shadow, value color = `$color-brand-primary`)

#### Changed files
- `src/app/components/timescale-selector/timescale-selector.component.ts` — replaced imports, removed getter
- `src/app/components/timescale-selector/timescale-selector.component.html` — new template with ng-select
- `src/app/components/timescale-selector/timescale-selector.component.scss` — rewritten for ng-select

#### How to verify
1. `npm start` → open http://localhost:4200
2. Click Timescale control — ng-select dropdown opens with Day / Week / Month
3. Select Month — timeline rebuilds, control shows "Month"
4. Visually: control keeps previous shape (grey "Timescale" on left, value on right)

#### Decisions and deviations
- Used `::ng-deep` to override inner ng-select styles within `.timescale-control` — per plan (encapsulation not changed to avoid breaking isolation)
- SCSS errors in `npm test` — pre-existing (confirmed: errors reproduce before changes)

---

### Module 2: Shadows on buttons, inputs, dropdowns [`src/styles`] [`src/app/components`]
**Status:** ✅ Accepted
**Time:** ~10 min

#### What was done
- `work-order-panel.component.scss`: added `box-shadow: 0 1px 4px rgba(0,0,0,0.10)` to `.btn-primary`, `.btn-secondary`, `.form-input`
- `timescale-selector.component.scss`: added shadow to `.today-btn` and `.ng-select-container` (in all states — normal/focused/opened)
- `styles.scss`: added shadow to global `.ng-select .ng-select-container` (covers Status dropdown in panel)

#### Changed files
- `src/app/components/work-order-panel/work-order-panel.component.scss` — shadow on buttons and input
- `src/app/components/timescale-selector/timescale-selector.component.scss` — shadow on today-btn and ng-select container
- `src/styles.scss` — global shadow on ng-select container

#### How to verify
1. Open http://localhost:4200
2. Today button — light shadow
3. Timescale control — light shadow
4. Open create panel: "Work Order Name" input, Create/Cancel buttons, Status dropdown — all have shadow per PNG

---

### Module 3: Remove border-right from .header-col [`src/app/components`]
**Status:** ✅ Accepted
**Time:** ~5 min

#### What was done
- `timeline-header.component.scss`: removed line `border-right: 1px solid $color-border` from `.header-col`
- `display: flex; align-items: center` already present — vertical centering untouched

#### Changed files
- `src/app/components/timeline-header/timeline-header.component.scss`

#### How to verify
1. Open http://localhost:4200
2. In timeline header (Aug 2024, Sep 2024 …) no vertical dividers between columns

---

### Module 4: Remove horizontal dividers between rows [`src/app/pages`]
**Status:** ✅ Accepted
**Time:** ~5 min

#### What was done
- `schedule-page.component.scss`: removed line `border-bottom: 1px solid $color-border` from `.schedule-row`
- `border-bottom` on `.schedule-header-row`, `.schedule-navbar`, `.schedule-page-header` — untouched

#### Changed files
- `src/app/pages/schedule-page/schedule-page.component.scss`

#### How to verify
1. Open http://localhost:4200
2. Between rows Genesis Hardware, Rodriques Electrics etc. no horizontal dividers
3. Border under header-row and under navbar/page-header remains

---

### Module 5: Vertical dividers + full height [`src/app/pages`]
**Status:** ✅ Accepted
**Time:** ~25 min

#### What was done
- `schedule-page.component.ts`: added `colWidthPx(col: TimelineColumn): number` (same logic as in TimelineHeaderComponent); imported `TimelineColumn`
- `schedule-page.component.html`: in `.timeline-row-area` added `col-divider` divs via `*ngFor`; after row block added `.schedule-filler` with `sticky-left` and `timeline-filler-area` with col-dividers
- `schedule-page.component.scss`: `.schedule-scroll` → `display: flex; flex-direction: column`; `.timeline-row-area` → `display: flex; align-items: stretch`; added classes `.col-divider`, `.schedule-filler`, `.timeline-filler-area`

#### Changed files
- `src/app/pages/schedule-page/schedule-page.component.ts`
- `src/app/pages/schedule-page/schedule-page.component.html`
- `src/app/pages/schedule-page/schedule-page.component.scss`

#### How to verify
1. Open http://localhost:4200
2. In each row vertical dividers visible, aligned with header columns
3. With few rows — empty area below also shows vertical dividers to viewport end
4. On horizontal scroll — dividers in rows and filler move in sync with header

---

### Module 6: Ghost bar "Click to add dates" [`src/app/pages`]
**Status:** ✅ Accepted
**Time:** ~20 min

#### What was done
- `schedule-page.component.ts`: added `hoveredCenterId`, `ghostBar` state; methods `onRowMouseMove`, `onRowMouseLeave`, `findColumnAt`
- `schedule-page.component.html`: added `(mousemove)` and `(mouseleave)` on `.timeline-row-area`; ghost-bar div with `*ngIf` by `hoveredCenterId === center.docId && ghostBar`
- `schedule-page.component.scss`: `cursor: pointer` on `.timeline-row-area`; styles `.ghost-bar`, `.ghost-icon`, `.ghost-label`

#### Changed files
- `src/app/pages/schedule-page/schedule-page.component.ts`
- `src/app/pages/schedule-page/schedule-page.component.html`
- `src/app/pages/schedule-page/schedule-page.component.scss`

#### How to verify
1. Open http://localhost:4200
2. Hover over empty row — semi-transparent blue bar "☞ Click to add dates" appears within current column
3. Hover over existing work-order bar — ghost bar doesn't appear
4. Click on empty cell — create panel opens

---

### Hotfix: Ghost bar optimization (mousemove throttling) [`src/app/pages`]
**Status:** ✅ Accepted
**Time:** ~15 min

#### What was done
- `schedule-page.component.ts`: introduced RAF throttle for `onRowMouseMove` — all events per frame collapsed into one `_flushGhostMove()` call, max 1 update per frame (≤60/s instead of 200+/s)
- `onRowMouseLeave` cancels pending RAF via `cancelAnimationFrame` — ghost state cleared without extra calls
- Added "column unchanged" check (`lastGhostColTs`) — skips state update if cursor stayed in same column, avoiding change detection
- `findColumnAt` optimized: for scale=day and scale=week uses `Math.floor(offsetX / width)` → O(1) instead of O(n) linear scan; for month (variable width) — same loop but with early exit
- `ngOnDestroy` added to cancel RAF on component destruction

#### Changed files
- `src/app/pages/schedule-page/schedule-page.component.ts` — RAF throttle, early-exit, O(1) findColumnAt, OnDestroy

#### How to verify
1. Open http://localhost:4200, open DevTools → Performance
2. Record profile while moving mouse over rows — change detection should not fire on every mousemove, only on column change
3. Ghost bar visual behavior unchanged

#### Decisions and deviations
- `ChangeDetectionStrategy.OnPush` not applied — that's a broad refactor of the entire component; RAF throttle + early-exit gives equivalent effect for this specific bottleneck
- `event.currentTarget` captured to an object before exiting handler (in RAF it becomes null)
