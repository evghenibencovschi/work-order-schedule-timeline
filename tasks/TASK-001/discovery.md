# Discovery TASK-001 — Clarifications and Decisions

The brief (`task.md`) is comprehensive: scope, statuses/colors, required libraries and validation are fixed.
Below are open points that the analyst closed with architectural decisions (questions for the client do not block the start).

## 1. Sketch design inaccessible from environment
**Question:** exact colors, spacing, typography — in Sketch via external link, no environment access.
**Decision:** build design system on SCSS variables per description from brief. Status colors taken from brief table (Open — blue, In Progress — blue/purple, Complete — green, Blocked — yellow/orange). Circular Std font connected via provided CDN in `index.html` with graceful fallback to system-ui.
Assumption documented; when Sketch access is available, token values in `_variables.scss` are fixed precisely
without changing component structure.

## 2. localStorage strategy
**Question:** serialize entire orders array as a whole vs delta updates.
**Decision:** serialize entire `WorkOrder[]` array as a whole under one key `wos.workOrders.v1`.
Data volume is small (dozens of orders), delta logic is unnecessary complexity. Write on every
change (create/update/delete) via service. Work centers — hardcoded, not stored in localStorage.

## 3. Required library versions
**Decision:** for Angular 17 install `@ng-bootstrap/ng-bootstrap@^16` (compatible with Angular 17) and
`@ng-select/ng-select@^12` (Angular 17). ng-bootstrap pulls peer `@popperjs/core`. ng-select styles
connected in `angular.json`/`styles.scss` (default theme), datepicker styled to match design.

## 4. Bar positioning model
**Decision:** grid is built from column-periods (day/week/month). Bar position and width are calculated
as pixel offsets: `left = (startDate - timelineStart) * pxPerDay`, `width = (end - start) * pxPerDay`.
Column width and pxPerDay depend on scale. Grid layout — CSS (sticky left panel), bars —
absolute positioning inside work center row.

## 5. Overlap validation
**Decision:** intersection = `aStart < bEnd && bStart < aEnd` within the same `workCenterId`.
In edit mode the edited order is excluded from the check by `id`. Logic — in service (testable).

## Summary
No blockers. All required decisions are fixed. Exact design token values — the only
assumption (Sketch inaccessible), isolated in `_variables.scss` and does not affect architecture.
