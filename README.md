# Work Order Schedule

A Gantt-style work order scheduling application built with Angular 17.

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Install dependencies

```bash
npm install
```

### Run development server

```bash
npm start
```

Navigate to `http://localhost:4200/`. The app reloads automatically on file changes.

### Run unit tests

```bash
npm test
```

### Production build

```bash
npm run build
```

---

## Key Technical Decisions

### Rendering Optimization

**Interval Tree virtualization** — only work orders that fall within the visible scroll window (+ 2× viewport buffer) are rendered in the DOM. The tree is queried on every scroll event via `VirtualizationService.computeRenderWindow()`, keeping the rendered node count proportional to the visible area rather than the total dataset size.

**ISO date string comparisons in the tree** — `YYYY-MM-DD` strings are lexicographically sortable by the ISO 8601 standard, so tree node comparisons (`<`, `>`) work correctly without parsing dates into timestamps. This avoids `Date` object allocation in the hot query path.

**RAF throttling + `runOutsideAngular`** — mouse event listeners are registered outside the Angular zone (`NgZone.runOutsideAngular`) so every `mousemove` does not trigger change detection. Ghost-bar position updates are batched into a single `requestAnimationFrame` callback per frame and skipped entirely when the cursor stays within the same timeline column (`lastGhostColTs` guard).

**Atomic CRUD pipeline** — one user action produces exactly one `BehaviorSubject.next()` → one `IntervalTree.build()` → one `updateVisibleOrders()`. There are no intermediate observable states between a save and the re-render.

**Timeline infinite scroll** — the visible date range expands automatically as the user scrolls toward either edge (`prependColumns` / `appendColumns` in `TimelineService`). When prepending, `scrollLeft` is corrected by the added pixel width so the viewport position does not jump.

### Architecture

**Standalone components** — all components, directives, and pipes use `standalone: true` with no NgModule overhead.

**Service / component separation** — business logic (CRUD, geometry calculations, interval tree queries, overlap detection) lives exclusively in services. Components handle only rendering and user interaction delegation.

**Reactive form with cross-field validation** — the work-order panel uses Angular Reactive Forms with a custom `endAfterStartValidator` group validator and real-time overlap detection via `VirtualizationService.hasOverlap()` before emitting a save event.

**Deterministic seed data** — `generateSeedOrders()` uses modular arithmetic instead of `Math.random()`, so the initial dataset is identical across page reloads and test runs.

---

## Additional Features

- **Keyboard shortcut** — pressing `Escape` closes the work-order panel from anywhere on the page (`@HostListener('document:keydown.escape')`).
- **Slide animation** — the work-order panel slides in from the right on open and slides out on close using Angular Animations, with separate enter (220ms ease-out) and leave (180ms ease-in) timings.
- **Persistent storage** — work orders are saved to `localStorage` on every mutation and restored on page load. Clearing the key `wos.workOrders.v1` resets to seed data.
