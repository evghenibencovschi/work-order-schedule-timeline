## Micro-modules TASK-001: Work Order Schedule Timeline

**Total modules:** 11
**Total estimate:** 21h 30m

Order by dependencies: environment → models → seed/data service → geometry service →
page scaffold → scale/timescale → bars → today/scroll → create panel → edit/delete → styles/test coverage.

---

### Module 1: Environment and dependency setup [1h] `[src/app]`

**Goal:** project builds and runs with ng-select and ng-bootstrap installed; placeholder removed; empty stub page renders at route `''`.

**Files to create/modify:**
- `package.json` — add `@ng-bootstrap/ng-bootstrap@^16`, `@ng-select/ng-select@^12`, `@popperjs/core`.
- `src/index.html` — connect Circular Std CDN (`<link>` from brief).
- `src/app/app.config.ts` — add `provideAnimations()`.
- `src/app/app.component.html` — remove placeholder, leave `<router-outlet />`.
- `src/app/app.component.ts` — clean up imports.
- `src/app/app.component.scss` — clear.
- `src/app/app.routes.ts` — route `''` → `loadComponent` of stub page.
- `src/app/pages/schedule-page/schedule-page.component.ts` — empty standalone component with heading.
- `styles.scss` / `angular.json` — connect ng-select style theme.

**Implementation steps:**
1. `npm i @ng-bootstrap/ng-bootstrap@^16 @ng-select/ng-select@^12 @popperjs/core`.
2. Add `provideAnimations()` to `appConfig`.
3. Connect font CDN in `index.html`.
4. Create stub `SchedulePageComponent` (standalone) with marker text.
5. Register route `''` via `loadComponent`; remove placeholder from `app.component`.
6. Connect ng-select styles.

**Verification:**
1. `npm start`, open http://localhost:4200.
2. Expected: instead of Angular welcome, stub `SchedulePageComponent` marker is visible, console without errors, `npm run build` passes.

**Dependencies:** none

---

### Module 2: Models and types [45m] `[src/app/models]`

**Goal:** all domain interfaces/types defined; project compiles in strict mode.

**Files to create/modify:**
- `src/app/models/work-order.model.ts` — `WorkOrderStatus` (union `'open' | 'in_progress' | 'complete' | 'blocked'`), `WorkOrder { id, name, status, workCenterId, startDate, endDate }` (dates — ISO `string`).
- `src/app/models/work-center.model.ts` — `WorkCenter { id, name }`.
- `src/app/models/timeline.model.ts` — `Timescale = 'day' | 'week' | 'month'`, `TimelineColumn { start, label, isToday }`, `TimelineGeometry { columns, pxPerDay, timelineStart, timelineEnd, totalWidth }`.
- `src/app/models/index.ts` — re-export (optional).

**Implementation steps:**
1. Describe status union and status→label/color mapping constant (or move to styles).
2. Describe `WorkOrder`, `WorkCenter`, `Timescale`, geometry types.

**Verification:**
1. `npm run build`.
2. Expected: build without type errors.

**Dependencies:** Module 1

---

### Module 3: Seed data and WorkOrderService (CRUD + localStorage) [2h 30m] `[src/app/services]`

**Goal:** service returns reactive list of orders and centers, supports create/update/delete, persists to localStorage; covered by unit tests.

**Files to create/modify:**
- `src/app/services/seed-data.ts` — 5 centers (Extrusion Line A, CNC Machine 1, Assembly Station, Quality Control, Packaging Line) + 8+ orders (all 4 statuses, multiple centers with multiple orders, dates around "today").
- `src/app/services/work-order.service.ts` — `workOrders$: Observable<WorkOrder[]>`, `workCenters: WorkCenter[]`, `create()`, `update()`, `delete()`, read/write localStorage (key `wos.workOrders.v1`).
- `src/app/services/work-order.service.spec.ts` — CRUD and persistence tests.

**Implementation steps:**
1. `BehaviorSubject<WorkOrder[]>`, initialize from localStorage or seed.
2. CRUD methods, after each — write to localStorage.
3. `id` generation (crypto.randomUUID / counter).
4. Tests: create adds, update changes, delete removes, data written to localStorage.

**Verification:**
1. `npm test` (WorkOrderService).
2. Expected: tests green; in browser (temporary log) seed list is visible.

**Dependencies:** Module 2

---

### Module 4: TimelineService (geometry + overlap) [2h] `[src/app/services]`

**Goal:** service builds columns and geometry for Day/Week/Month and determines intersections; covered by tests.

**Files to create/modify:**
- `src/app/services/timeline.service.ts` — `buildGeometry(scale, today): TimelineGeometry` (range ±2 weeks Day / ±2 months Week / ±6 months Month, columns, `pxPerDay`, `totalWidth`, `isToday` mark); `barPosition(order, geometry): { left, width }` with clamp to boundaries; `hasOverlap(order, all, ignoreId?): boolean`.
- `src/app/services/timeline.service.spec.ts` — tests for columns by scale, bar positions, overlap (including edit exclusion by id).

**Implementation steps:**
1. Range functions and column generation by scale.
2. `pxPerDay`/column width per scale; `barPosition` with clamp.
3. `hasOverlap`: `aStart < bEnd && bStart < aEnd` within `workCenterId`, exclude `ignoreId`.
4. Tests for boundary dates and intersections.

**Verification:**
1. `npm test` (TimelineService).
2. Expected: tests green for all three scales and overlap cases.

**Dependencies:** Module 2

---

### Module 5: Page scaffold — centers × timeline grid [2h 30m] `[src/app/pages]`

**Goal:** on screen sticky list of centers on left and scrollable timeline area on right; rows aligned; data from services.

**Files to create/modify:**
- `src/app/pages/schedule-page/schedule-page.component.ts` — inject `WorkOrderService` + `TimelineService`, state `scale` (default `'week'`), geometry, `workOrders$` via `async`.
- `src/app/pages/schedule-page/schedule-page.component.html` — layout: sticky left center column, scrollable right area with center rows.
- `src/app/pages/schedule-page/schedule-page.component.scss` — CSS grid + `position: sticky; left:0`, horizontal scroll of right part.
- `src/app/pipes/timeline-date.pipe.ts` — column label formatting by scale (for module 6, can create here).

**Implementation steps:**
1. Two-zone markup; left panel fixed during horizontal scroll.
2. Render rows by `workCenters`; row height fixed, area width = `totalWidth`.
3. Row hover highlight.

**Verification:**
1. `npm start`.
2. Expected: 5 center rows, left panel doesn't scroll on horizontal scroll, timeline area wider than viewport and scrolls.

**Dependencies:** Module 3, Module 4

---

### Module 6: Date scale + timescale switcher [1h 30m] `[src/app/components]`

**Goal:** date scale at top of timeline; Day/Week/Month dropdown rebuilds scale and area width.

**Files to create/modify:**
- `src/app/components/timeline-header/timeline-header.component.ts/.html/.scss` — render geometry columns with labels (via `timeline-date.pipe`).
- `src/app/components/timescale-selector/timescale-selector.component.ts/.html/.scss` — ng-select or segment control Day/Week/Month, `@Output() scaleChange`.
- `schedule-page` — embed header and selector, react to scale change (recalculate geometry).

**Implementation steps:**
1. Header maps `geometry.columns` to labels.
2. Selector emits selected scale; page recalculates geometry.
3. Align column widths of header and rows.

**Verification:**
1. `npm start`, switch Day/Week/Month.
2. Expected: scale and area width change, same data.

**Dependencies:** Module 5

---

### Module 7: Order bars + status badges + tooltip [2h 30m] `[src/app/components]`

**Goal:** orders drawn as bars at correct dates in their center row, with status badge, name and tooltip; no overflow beyond grid.

**Files to create/modify:**
- `src/app/components/work-order-bar/work-order-bar.component.ts/.html/.scss` — `@Input() order`, `@Input() geometry`; absolute position via `barPosition`; status badge (color by status), name, three-dots button (no menu yet), tooltip on hover (name/status/dates).
- `schedule-page.component.html` — render bars inside corresponding center row.

**Implementation steps:**
1. Calculate `left/width` via `TimelineService.barPosition`.
2. Status colors from design tokens (Open blue, In Progress blue/purple, Complete green, Blocked yellow/orange).
3. Tooltip (ngb-tooltip or CSS) with order data.

**Verification:**
1. `npm start`.
2. Expected: 8+ bars at correct dates/centers, colors by status, on hover — tooltip, bars within grid boundaries in all scales.

**Dependencies:** Module 6

---

### Module 8: "Today" indicator + Today button + centering [1h] `[src/app/pages]`

**Goal:** current day vertical line visible on load, initial view centered on today, Today button returns scroll to current date.

**Files to create/modify:**
- `schedule-page.component.html/.ts/.scss` — absolute "today" line via geometry; `@ViewChild` on scroll container; `scrollToToday()` method; initial scroll on load/scale change.
- `timescale-selector` — "Today" button (`@Output() today`).

**Implementation steps:**
1. Line position = `(today - timelineStart) * pxPerDay`.
2. After render/scale change — `scrollLeft` so today is in center of viewport.
3. Today button calls same centering.

**Verification:**
1. `npm start`.
2. Expected: on load "today" line in center; scroll to side, press Today → view returns to today.

**Dependencies:** Module 7

---

### Module 9: Create panel (slide-in, Reactive Forms, ng-select, datepicker) [3h] `[src/app/components]`

**Goal:** click on empty area opens slide-in Create panel from right with prefilled date; filling and submit creates order; validation (required, End>Start, overlap) shows errors.

**Files to create/modify:**
- `src/app/components/work-order-panel/work-order-panel.component.ts/.html/.scss` — `@Input() mode`, `@Input() context` (center+click date); `FormGroup` (name required, status ng-select default Open, startDate ngb-datepicker prefilled, endDate default Start+7d); `@Output() save`, `@Output() cancel`; slide-in animation; `NgbDateStruct`↔ISO mapping.
- `schedule-page` — determine center+date from click, open panel in `mode='create'`, handle save → `WorkOrderService.create`; close on click outside/Cancel/success.
- Validation: required, `End>Start`, `TimelineService.hasOverlap` → visible message, no saving.

**Implementation steps:**
1. Build form and panel, slide-in/out animation.
2. Map click date (column → date) and center to context.
3. Submit: form validation + overlap; on success `create` and close.
4. Close on click outside and Cancel.

**Verification:**
1. `npm start`.
2. Expected: click on empty area → panel with click date; fill name, select status, dates → Create adds bar; error on overlap/invalid form visible, order not created.

**Dependencies:** Module 7 (Module 8 does not block)

---

### Module 10: Three-dots menu — Edit / Delete [2h] `[src/app/components]`

**Goal:** bar menu opens Edit (same panel in edit mode, prefilled, Save button) and Delete (instant removal); overlap on edit excludes the order itself.

**Files to create/modify:**
- `work-order-bar` — dropdown menu Edit/Delete (`@Output() edit`, `@Output() delete`).
- `work-order-panel` — support `mode='edit'`: prefill from order, "Save" button, overlap with `ignoreId = order.id`.
- `schedule-page` — open panel `mode='edit'` with order data → save → `update`; delete → `WorkOrderService.delete`.

**Implementation steps:**
1. Three-dots menu with Edit/Delete.
2. Edit opens panel with prefill and Save.
3. Delete removes without confirmation.
4. Overlap on edit excludes the edited order.

**Verification:**
1. `npm start`.
2. Expected: Edit changes order (no false overlap with itself); Delete removes bar; F5 preserves changes (localStorage).

**Dependencies:** Module 9

---

### Module 11: Design polish, accessibility, and test coverage [2h] `[src/styles]`

**Goal:** unified design tokens, Circular Std typography, animations/hover per brief; Escape closes panel, Tab navigation through form; key components covered by tests; acceptance criteria met.

**Files to create/modify:**
- `src/styles/_variables.scss` — tokens: status colors, spacing, column/row sizes, typography.
- `src/styles.scss` — variables import, font fallback, base resets, ng-select theme.
- Components — align colors/spacing to tokens, hover effects, slide animations.
- `work-order-panel` — `Escape` closes (HostListener), correct Tab order.
- `schedule-page.component.spec.ts`, `work-order-bar.component.spec.ts` — smoke/behaviour tests.

**Implementation steps:**
1. Extract tokens, apply across components.
2. Panel animations and bar/row hover effects.
3. Escape closing and keyboard navigation.
4. Complete unit tests to pass `npm test`.

**Verification:**
1. `npm test` and `npm start`, go through acceptance criteria checklist from `task.md`.
2. Expected: all acceptance criteria met, tests green, production build passes style budget.

**Dependencies:** Module 10
