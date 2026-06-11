# Implementation Log TASK-001

### Module 1: Environment Setup and Dependencies [src/app]
**Status:** ✅ Accepted
**Time:** ~25 min

#### What was done
- Installed `@ng-bootstrap/ng-bootstrap@^16`, `@ng-select/ng-select@^12`, `@popperjs/core`
- Added `provideAnimations()` to `appConfig`
- Connected Circular Std font CDN in `index.html`
- Created stub `SchedulePageComponent` (standalone, inline template)
- Registered route `''` via `loadComponent` in `app.routes.ts`
- Removed Angular placeholder from `app.component.html` (kept `<router-outlet />`)
- Cleaned up `app.component.ts` (removed `title` field)
- Connected ng-select theme in `styles.scss`, added base resets and font
- Updated `app.component.spec.ts` — removed stale `title` tests

#### Changed files
- `package.json` — added 3 dependencies
- `src/app/app.config.ts` — `provideAnimations()`
- `src/app/app.routes.ts` — route `''` → `SchedulePageComponent`
- `src/app/app.component.ts` — removed `title` field
- `src/app/app.component.html` — only `<router-outlet />`
- `src/app/app.component.spec.ts` — updated for new component
- `src/index.html` — Circular Std CDN
- `src/styles.scss` — ng-select theme, resets, font
- `src/app/pages/schedule-page/schedule-page.component.ts` — stub (created)

#### How to verify
1. `npm start` → open http://localhost:4200 → see "SchedulePageComponent — Work Order Timeline"
2. `npx tsc --noEmit` → no errors
3. `npm test` → 1 test passing

#### Decisions and deviations
- ng-select styles connected via `@import` in `styles.scss` (not via `angular.json`) to avoid changing the global build config unnecessarily
- `SchedulePageComponent` created with inline template (stub) — Module 5 will replace with `templateUrl`

---

### Module 2: Models and Types [src/app/models]
**Status:** ✅ Accepted
**Time:** ~15 min

#### What was done
- Created `work-order.model.ts` — `WorkOrderStatus` type, `WorkOrder` interface, `STATUS_LABELS` constant
- Created `work-center.model.ts` — `WorkCenter` interface
- Created `timeline.model.ts` — `Timescale` type, `TimelineColumn`, `TimelineGeometry` interfaces
- Created `index.ts` — re-exports all models

#### Changed files
- `src/app/models/work-order.model.ts` — created
- `src/app/models/work-center.model.ts` — created
- `src/app/models/timeline.model.ts` — created
- `src/app/models/index.ts` — created

#### How to verify
1. `npx tsc --noEmit` → no type errors

#### Decisions and deviations
- Dates in `WorkOrder` stored as ISO strings (`YYYY-MM-DD`) — serializable to localStorage; mapping to `NgbDateStruct` done in panel (Module 9)

---

### Module 3: Seed Data and WorkOrderService (CRUD + localStorage) [src/app/services]
**Status:** ✅ Accepted
**Time:** ~20 min

#### What was done
- Created `seed-data.ts` — 5 work centers (Extrusion Line A, CNC Machine 1, Assembly Station, Quality Control, Packaging Line) and 10 orders (all 4 statuses, several centers with multiple orders, dates computed dynamically relative to `today`)
- Created `work-order.service.ts` — `BehaviorSubject<WorkOrderDocument[]>` initialized from localStorage (key `wos.workOrders.v1`) or seed; methods `create()`, `update()`, `delete()` with persist after each change; `workCenters` — static array from seed
- Created `work-order.service.spec.ts` — 13 tests: initialization, loading from localStorage, CRUD operations and persistence

#### Changed files
- `src/app/services/seed-data.ts` — created
- `src/app/services/work-order.service.ts` — created
- `src/app/services/work-order.service.spec.ts` — created

#### How to verify
1. `npm test -- --watch=false` → 14 tests passing (1 from Module 1 + 13 new)
2. `npx tsc --noEmit` → no type errors

#### Decisions and deviations
- Seed dates generated dynamically via `daysFromToday()` — data always current on first run
- `create()` returns the created `WorkOrderDocument` for convenience in tests and panel (Module 9)
- `workCenters` — `readonly`, not reactive (no CRUD for centers in brief)

---

### Module 4: TimelineService (geometry + overlap) [src/app/services]
**Status:** ✅ Accepted
**Time:** ~25 min

#### What was done
- Created `timeline.service.ts` — `buildGeometry(scale, today?)` builds `TimelineGeometry` for Day (±14d), Week (±2m), Month (±6m) with columns, `pxPerDay`, `timelineStart/End`, `totalWidth`; `barPosition(order, geometry)` with clamp to boundaries; `hasOverlap(orderData, all, ignoreId?)` via lexicographic ISO string comparison
- Created `timeline.service.spec.ts` — 34 tests: `daysDiff`, all three scale geometries (column count, pxPerDay, start/end, isToday), `barPosition` (normal/left-clamp/right-clamp/out-of-bounds), `hasOverlap` (overlap/no-overlap/different-centers/ignoreId/empty-list)

#### Changed files
- `src/app/services/timeline.service.ts` — created
- `src/app/services/timeline.service.spec.ts` — created

#### How to verify
1. `npm test -- --watch=false` → 48 tests passing
2. `npx tsc --noEmit` → no type errors

#### Decisions and deviations
- `pxPerDay`: day=60, week=20, month=6 — final values will be tuned in Module 11 (design polish)
- `hasOverlap` compares dates as ISO strings (lexicographic) — correct for `YYYY-MM-DD` format, no overhead of `Date` objects
- `parseISODate` uses local constructor `new Date(y, m-1, d)` to avoid UTC shift when parsing `YYYY-MM-DD` strings
- `daysDiff` — `public` for use in tests and `SchedulePageComponent` (centering Today)

---

### Module 5: Page Scaffold — centers × timeline grid [src/app/pages]
**Status:** ✅ Accepted
**Time:** ~20 min

#### What was done
- Rewrote `schedule-page.component.ts` — stub replaced with full component: inject `WorkOrderService` + `TimelineService`, state `scale='week'`, `geometry`, `workOrders$`, `workCenters`, method `onScaleChange()`; template moved to `templateUrl`, styles to `styleUrl`
- Created `schedule-page.component.html` — layout: toolbar, header row (sticky top), center rows (sticky left) with `timeline-row-area` of correct width
- Created `schedule-page.component.scss` — `position: sticky; left: 0` for left column, `overflow-x: auto` for scroll container, row hover highlight, base color/size tokens
- Created `src/app/pipes/timeline-date.pipe.ts` — pipe stub (returns `column.label`), full implementation in Module 6

#### Changed files
- `src/app/pages/schedule-page/schedule-page.component.ts` — rewritten
- `src/app/pages/schedule-page/schedule-page.component.html` — created
- `src/app/pages/schedule-page/schedule-page.component.scss` — created
- `src/app/pipes/timeline-date.pipe.ts` — created

#### How to verify
1. `npm start` → 5 center rows, left column doesn't scroll on horizontal scroll, right area wider than viewport
2. `npm test -- --watch=false` → 48 tests passing (no new tests — UI scaffold)

#### Decisions and deviations
- `onScaleChange()` placed in component now — Module 6 just wires selector to this method
- `TimelineDatePipe` stub created in Module 5 as planned (`can be set up here`)

---

### Module 6: Date Scale + Scale Switcher [src/app/components]
**Status:** ✅ Accepted
**Time:** ~20 min

#### What was done
- Updated `timeline-date.pipe.ts` — `transform(col, scale)` returns compact labels: Day → "Mon 8", Week → "Jun 1", Month → "Jun 2026"
- Created `TimelineHeaderComponent` — renders flex row of columns with width `colWidthPx(col)` (day: `pxPerDay`, week: `7*pxPerDay`, month: `daysInMonth*pxPerDay`); today column highlighted with background
- Created `TimescaleSelectorComponent` — Day/Week/Month segment buttons, `@Input() value`, `@Output() scaleChange`; active button in blue
- Updated `schedule-page.component.ts/.html` — imported and embedded both components in toolbar and header-row

#### Changed files
- `src/app/pipes/timeline-date.pipe.ts` — updated (compact labels)
- `src/app/components/timeline-header/timeline-header.component.ts/.html/.scss` — created
- `src/app/components/timescale-selector/timescale-selector.component.ts/.html/.scss` — created
- `src/app/pages/schedule-page/schedule-page.component.ts` — added component imports
- `src/app/pages/schedule-page/schedule-page.component.html` — added `app-timescale-selector` and `app-timeline-header`

#### How to verify
1. `npm start` → toolbar shows Day/Week/Month segment; date scale visible in header; switching changes scale and area width
2. `npm test -- --watch=false` → 48 tests passing

#### Decisions and deviations
- Segment control chosen over ng-select — three options read better as buttons; ng-select will be needed for center selection in panel (Module 9)
- Column widths computed in header component (not in service) — header owns its own geometry, service stays pure

---

### Module 7: Order Bars + Status Badges + Tooltip [src/app/components]
**Status:** ✅ Accepted
**Time:** ~25 min

#### What was done
- Created `WorkOrderBarComponent` — position via `TimelineService.barPosition`, `:host { display: contents }` (bar positioned relative to `timeline-row-area`); bar with badge (8px circle), name (ellipsis), `···` button (stub); colors by status (open=blue, in_progress=purple, complete=green, blocked=yellow); `ngbTooltip` with template: name + status + date range
- Updated `SchedulePageComponent` — added `NgIf`, `WorkOrderBarComponent`; method `ordersForCenter()` filters orders by centerId; `*ngIf="workOrders$ | async as orders"` wrapper
- Added `overflow: hidden` to `.timeline-row-area` — bars don't bleed outside grid
- Added global styles `.wo-tooltip` in `styles.scss` — for tooltip content rendered in body

#### Changed files
- `src/app/components/work-order-bar/work-order-bar.component.ts/.html/.scss` — created
- `src/app/pages/schedule-page/schedule-page.component.ts/.html/.scss` — updated
- `src/styles.scss` — added `.wo-tooltip` styles

#### How to verify
1. `npm start` → 10 bars in their center rows, colors by status, hover tooltip with name/status/dates, bars clamp to edges

#### Decisions and deviations
- `:host { display: contents }` — host element is transparent, inner `.bar` positioned relative to `timeline-row-area` without extra wrappers
- Tooltip styles in `styles.scss` — only way to apply styles to content rendered in `container="body"` without ng-deep

---

### Module 8: "Today" Indicator + Today Button + Centering [src/app/pages]
**Status:** ✅ Accepted
**Time:** ~15 min

#### What was done
- Added `@Output() today` to `TimescaleSelectorComponent`; Today button next to segment control
- Added `@ViewChild('scrollContainer')` to `SchedulePageComponent`; `ngAfterViewInit()` → `setTimeout(() => scrollToToday())`; `onScaleChange()` also calls `scrollToToday()` after geometry update
- `todayLineLeft` — getter: `daysDiff(timelineStart, today) * pxPerDay`, clamped to [0, totalWidth]
- `scrollToToday()` — `scrollLeft = (CENTER_COL_WIDTH + todayLineLeft) - viewportWidth/2`
- `.today-line` (2px red, opacity 0.7) added in `timeline-header-area` and every `timeline-row-area`; `pointer-events: none`, `z-index: 0` (behind bars)

#### Changed files
- `src/app/components/timescale-selector/timescale-selector.component.ts/.html/.scss` — added Today button
- `src/app/pages/schedule-page/schedule-page.component.ts` — `AfterViewInit`, `scrollToToday`, `todayLineLeft`
- `src/app/pages/schedule-page/schedule-page.component.html` — `#scrollContainer`, `(today)`, today line
- `src/app/pages/schedule-page/schedule-page.component.scss` — `.today-line` styles

#### How to verify
1. `npm start` → on load view is centered on today; red line visible; Today button returns scroll to today; scale change also centers

#### Decisions and deviations
- `CENTER_COL_WIDTH = 220` — constant in component, matches SCSS `$center-col-width`; Module 11 will move to tokens
- `setTimeout(0)` instead of `AfterViewChecked` — avoids ExpressionChangedAfterItHasBeenChecked, one tick sufficient after render

---

### Module 9: Create Panel (Reactive Forms, ng-select, datepicker) [src/app/components]
**Status:** ✅ Accepted
**Time:** ~30 min

#### What was done
- Added `snapshot` getter to `WorkOrderService` for synchronous reading of current orders
- Created `WorkOrderPanelComponent` — slide-in `position: fixed` on right; Reactive Forms (`name`, `status`, `workCenterId`, `startDate`, `endDate`); `ngbDatepicker` popup for dates; `ng-select` for status and center; form-level validator `endAfterStart`; overlap check via `TimelineService.hasOverlap + snapshot`; slide-in/out animation via `@HostBinding('@slideIn')`; `PanelContext` interface exported
- Updated `SchedulePageComponent` — `panelOpen/Mode/Context` state; `onTimelineClick()` (click on empty zone → panel with context); `closePanel()` / `onPanelSave()` → `workOrderService.create()`
- Updated page template — `(click)="onTimelineClick($event, center.docId)"` on `timeline-row-area`, backdrop (`position: fixed; inset:0; rgba backdrop`), `app-work-order-panel` with `*ngIf`

#### Changed files
- `src/app/services/work-order.service.ts` — added `snapshot` getter
- `src/app/components/work-order-panel/work-order-panel.component.ts/.html/.scss` — created
- `src/app/pages/schedule-page/schedule-page.component.ts/.html/.scss` — updated

#### How to verify
1. `npm start` → click on empty zone → panel opens with prefilled date and center; fill in name → Create adds bar; required/End>Start/overlap validation works

#### Decisions and deviations
- `snapshot` getter instead of `allOrders @Input()` — simpler: panel reads current orders on submit, no extra dataflow
- `NgbInputDatepicker` (popup) instead of inline `NgbDatepicker` — less vertical space in panel
- `@HostBinding('@slideIn')` — applies `:enter`/`:leave` animation to host element; works with `*ngIf` in parent
