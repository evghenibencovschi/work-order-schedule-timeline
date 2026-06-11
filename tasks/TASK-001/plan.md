# Implementation Plan TASK-001 — Work Order Schedule Timeline

## Goal

Implement an interactive **Work Order Schedule Timeline** component for a manufacturing ERP:
timeline of work orders by work centers with Day/Week/Month scales, create/edit/delete
orders directly on the timeline, overlap validation, localStorage persistence.

## Current Codebase State

- Clean Angular 17 scaffold (standalone, strict mode, SCSS).
- `app.component` — placeholder Angular welcome (replaced with timeline host).
- `app.routes.ts` is empty; essentially no routing (SPA with a single screen).
- No `models/`, `services/`, `components/`, `pages/`, `pipes/` layers.
- `@ng-select/ng-select` and `@ng-bootstrap/ng-bootstrap` **not installed** — required.
- `styles.scss` is empty.

## Architecture Decision

**Layers (orchestrator tags):**
- `[src/app/models]` — interfaces `WorkOrder`, `WorkCenter`, enum/union `WorkOrderStatus`, `Timescale`, timeline column type.
- `[src/app/services]` — `WorkOrderService` (CRUD + overlap + localStorage), `TimelineService` (column/geometry generation by scale).
- `[src/app/components]` — presentational: center row, order bar, date scale, "today" indicator, Create/Edit panel, scale dropdown, three-dots menu, tooltip.
- `[src/app/pages]` — `SchedulePageComponent` — container, connects services and components, holds UI state (scale, open panel, scroll).
- `[src/app/pipes]` — date formatting pipe for scale/tooltip.
- `[src/styles]` — global design tokens (`_variables.scss`), Circular Std connection, ng-select styles.

**Principles:** component — display only, logic (CRUD, overlap, geometry) — in services.
Standalone-first. Reactivity via RxJS `BehaviorSubject` in `WorkOrderService` + `async` pipe.
Reactive Forms in panel. Strict mode maintained (explicit types, no property-access-from-index-signature).

**State:** `WorkOrderService` holds `BehaviorSubject<WorkOrder[]>`, restored from localStorage,
writes back on every change. Work centers — static seed. UI state (current scale,
mode/data of open panel) lives in `SchedulePageComponent`.

**Timeline geometry:** `TimelineService` by scale returns `{ columns[], pxPerDay, timelineStart, timelineEnd }`.
Bar: `left = (start - timelineStart) * pxPerDay`, `width = (end - start + 1) * pxPerDay`. Left panel of centers —
`position: sticky; left: 0`. "Today" indicator — absolute line by the same formula.

## Files to Create

**Models** (`src/app/models/`):
- `work-order.model.ts` — `WorkOrderStatus` (union `'open' | 'in_progress' | 'complete' | 'blocked'`), `WorkOrder { id, name, status, workCenterId, startDate, endDate }` (dates — ISO `string`).
- `work-center.model.ts` — `WorkCenter { id, name }`.
- `timeline.model.ts` — `Timescale = 'day' | 'week' | 'month'`, `TimelineColumn { start, label, isToday }`, `TimelineGeometry { columns, pxPerDay, timelineStart, timelineEnd, totalWidth }`.
- `src/app/models/index.ts` — re-export (optional).

**Services** (`src/app/services/`):
- `work-order.service.ts` (+ `.spec.ts`) — seed data, CRUD, `hasOverlap()`, localStorage.
- `timeline.service.ts` (+ `.spec.ts`) — `buildGeometry(scale, today)`, column generation.
- `seed-data.ts` — hardcoded 5 centers + 8+ orders (all 4 statuses).

**Pipe** (`src/app/pipes/`):
- `timeline-date.pipe.ts` — column label formatting by scale.

**Components** (`src/app/components/`):
- `timeline-header/` — date scale (columns by scale).
- `timescale-selector/` — Day/Week/Month dropdown + Today button.
- `work-order-bar/` — order bar (name, status badge, three-dots menu), tooltip.
- `work-order-panel/` — shared Create/Edit panel (Reactive Forms, ng-select, ngb-datepicker), slide-in.

**Page** (`src/app/pages/`):
- `schedule-page/` (+ `.spec.ts`) — container: centers×timeline grid, sticky panel, today indicator, panel orchestration.

**Styles** (`src/`):
- `styles/_variables.scss` — design tokens (status colors, spacing, column/row sizes).
- `styles.scss` — variables import, Circular Std, ng-select theme, base resets.

## Files to Modify

- `package.json` — add `@ng-select/ng-select`, `@ng-bootstrap/ng-bootstrap`, `@popperjs/core`.
- `angular.json` — include ng-select styles (if not via `styles.scss`).
- `src/app/app.config.ts` — `provideAnimations()` (slide-in), ng-bootstrap providers if needed.
- `src/app/app.routes.ts` — route `''` → `SchedulePageComponent` (lazy `loadComponent`).
- `src/app/app.component.html/.ts/.scss` — remove placeholder, leave `<router-outlet />`.
- `src/index.html` — add Circular Std CDN font link.

## Key Architecture Decisions

| Decision | Rationale |
|---|---|
| State in `WorkOrderService` via `BehaviorSubject` | Single source of truth, reactivity, `async` pipe without manual subscriptions |
| Geometry in `TimelineService` (pure functions) | Testable, reusable in scale/bars/indicator |
| One `work-order-panel` for create/edit with `mode: 'create' \| 'edit'` | Requirement from assignment, no duplication |
| localStorage — entire array at once under one key | Small data volume, simplicity, reliability |
| Design tokens isolated in `_variables.scss` | Sketch inaccessible from environment — exact values fixed in one place |
| `ngb-datepicker` uses `NgbDateStruct`, model — ISO strings | Struct↔ISO mapping in panel, model stays serializable |

## Expected Result

- Single screen: sticky list of 5+ centers on left, scrollable timeline with bars on right.
- Day/Week/Month switcher rebuilds scale and bar positions on same data.
- "Today" vertical line; Today button centers view.
- Click on empty area → slide-in Create panel with prefilled date; three-dots menu → Edit/Delete.
- Validation: required, End > Start, no overlap per center — otherwise visible error, order not saved.
- Data survives F5 (localStorage). Tooltip on hover, Escape closes panel.
- Unit tests for services and key components pass `npm test`.

## Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Sketch inaccessible — inaccurate design tokens | Med (40% of score — design) | Tokens in `_variables.scss`, precise fix in one file when access available |
| ng-bootstrap/ng-select versions under Angular 17 | Med | Fixed compatible majors (ngb ^16, ng-select ^12); verify `npm install` |
| Bar geometry at boundary dates (overflow beyond grid) | Med | Clamp `left/width` to timeline boundaries, cover with tests |
| Overlap on edit (self-intersection) | Low | Exclude by `id` in `hasOverlap`, test for edit case |
| Sticky left panel + horizontal scroll | Low | CSS grid + `position: sticky`, verify in browser |
