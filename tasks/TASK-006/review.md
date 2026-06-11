## Code Review: TASK-006 — UI Polish (logo, header, scroll, dropdowns, datepicker, layout)

**Date:** 2026-06-11
**Branch:** master
**Files changed:** 14+ · **Lines:** +600 / -100 (approximate per task)

---

### Summary

Implementation is done well across most items: logo, date formats, datepicker inputs, Status dropdown and scroll isolation. The rendering and CRUD optimization architecture is well-designed and follows Angular 17 best-practices. Two issues require fixes before PR: an unclosed acceptance criterion for 1440px centering and dead tooltip code.

---

### ✅ What's good

#### Rendering optimization
- **IntervalTree + 2× viewport buffer** (`VirtualizationService`): only orders in the visible window ±2 viewport widths are rendered in DOM. With 10 visible days (day-scale) the buffer extends the window to ~50 days — most bars will be visible without repaint on scroll.
- **ISO strings in `searchNode`**: `YYYY-MM-DD` comparison is lexicographically correct — this format is lexicographic-sortable per ISO 8601 standard. Not an error, but the right choice without Date-parsing overhead.
- **`ngZone.runOutsideAngular()` + RAF throttling** for mousemove: Angular CD doesn't fire on every mouse event. `rafGhostId` guarantees one RAF in the queue.
- **`lastGhostColTs` guard** (line 211): `detectChanges()` only called on column change under cursor — not every pixel of movement.
- **`trackBy: trackByOrderId`** on bars `*ngFor`: DOM nodes not recreated on `expand-timeline`.
- **Pure pipe `TimelineDatePipe`**: Angular caches result at `TimelineColumn` reference level — no repeated calls when data is unchanged.
- **`rafPending` flag** in `onScroll`: one RAF update of visible orders at a time.
- **Prepend correctly restores `scrollLeft`**: `addedWidth = newGeo.totalWidth - this.geometry.totalWidth` — position doesn't "jump" when adding columns on the left.

#### CRUD optimization
- **Immutable update pattern** (`[...arr, doc]`, `.map()`, `.filter()`) via BehaviorSubject: change propagates reactively, reference equality works for OnPush.
- **`hasOverlap()` via tree query** (`O(log n + k)`): overlap-detection is not a linear scan over all orders.
- **`ordersForCenter()` — O(1) Map lookup**: Map built once in `updateVisibleOrders()`, not filtering array on every row.
- **Atomic CRUD**: `create/update/delete` → 1 `next()` → 1 `tree.build()` → 1 `updateVisibleOrders()`. No intermediate states.

#### General architecture
- Standalone components throughout, no NgModule overhead.
- Clear separation: logic → services, rendering → components.
- Strict TypeScript typing, no `any`.
- No `console.log`, `debugger`, `TODO`, `FIXME` in `src/`.
- `takeUntilDestroyed()` in page component.
- Reactive forms with custom validator `endAfterStartValidator`.
- `@HostListener('document:keydown.escape')` + `@HostBinding('@slideIn')` — Angular-native approach instead of DOM listening.

---

### Issues

#### 🔴 Critical (1)

**1. Acceptance criterion "1440px centered" not met — intentional revert without documentation**

`task.md`: *"1440px container centered on screen; content starts with 102px padding"*

From git history:
- `6470fc1` — implemented `max-width: 1440px; margin: 0 auto` on `.schedule-page`, `padding: 0 102px` on navbar, `padding: 28px 102px 0` on page-header, `padding-left: 102px` on `.center-col`.
- `ffa5ba0` — explicitly reverted: "revert frame/centering, keep only padding-left 102px".
- `9c23b0a` — refactor: "move padding-left 102px to schedule-page container".

Current code:
```scss
.schedule-page { padding-left: 102px }  // left padding only
// max-width, margin: 0 auto — absent
```

On screens > 1440px the app stretches to full width without centering. Reason for revert not recorded in `log.md`. Before PR: either implement centering (with fix for whatever caused the revert), or explicitly agree with customer to drop this acceptance criterion.

---

#### 🟡 Important (3)

**2. `log.md` is stale: describes removed code**

`log.md` captured state before later fix-commits. Specifically:
- **Module 5** in log.md: "added `max-width: 1440px; margin: 0 auto`" — reverted by commit `ffa5ba0`.
- **Module 4** in log.md: "added `ng-label-tmp` and `ng-option-tmp`" — `ng-option-tmp` removed by commit `4572de3 fix(panel): remove badge from status dropdown options`.

Not critical functionally (`ng-option-tmp` removed intentionally), but creates false context: reviewer and tester read log.md as source of truth and expect badge in list options, which isn't there.

**Fix:** add notes to log.md about reverts and reasons.

---

**3. Dead tooltip code — 4 artifacts**

Tooltip for bar was introduced and then abandoned. Traces:

| Artifact | File | Line |
|---|---|---|
| `import NgbTooltip` | `work-order-bar.component.ts` | `imports: [NgbTooltip, ...]` |
| `placement="top auto"` + `container="body"` on `<div>` without `[ngbTooltip]` | `work-order-bar.component.html` | 4–5 |
| `get dateRange()` — public, tested, not used in template | `work-order-bar.component.ts` | 38–44 |
| `.wo-tooltip { ... }` — class with no consumer | `src/styles.scss` | 159–168 |

Spec test `'dateRange contains separator arrow'` tests the dead getter. Remove all 4 artifacts + corresponding `it` block in spec.

---

**4. Stale comment references removed function**

`src/app/services/work-order.service.ts:21`:
```typescript
// For acceptance test: replace SEED_WORK_ORDERS with generateLargeTestOrders(10_000)
```
Function `generateLargeTestOrders` was removed in a recent commit. Comment is now dead.

---

#### 🔵 Recommendations (4)

**5. No `ChangeDetectionStrategy.OnPush` on leaf components**

`WorkOrderBarComponent` and `TimelineHeaderComponent` accept only immutable `@Input` (objects replaced wholesale on change). Without OnPush Angular visits these components on every `detectChanges()` from parent — on scroll that's every scroll-RAF.

OnPush + correct immutable reference propagation would substantially reduce check count with many visible bars.

---

**6. `colWidthPx()` without memoization called from template**

Method called for each `col-divider` element (in `timeline-row-area` and `timeline-filler-area`), for each row, on every CD cycle. In `month` mode: 13 columns × (20 rows + filler) = 273 calls, each creating `new Date(...)`.

Solution: pre-compute `widthPx` as field on `TimelineColumn` when building geometry in `TimelineService`, or use a pure pipe.

---

**7. `persist()` synchronous without debounce**

`localStorage.setItem(JSON.stringify(orders))` blocks main thread. For current seed data (~500 orders ≈ 50–80KB) that's ≈ 1ms — negligible. At 10k+ orders serialization takes 10–50ms and blocks UI after every create/update/delete.

Future solution: `debounceTime(300)` before `persist()` or `requestIdleCallback`.

---

**8. `VirtualizationService` subscription without cleanup**

```typescript
constructor(wo: WorkOrderService) {
  wo.workOrders$.subscribe(orders => this.tree.build(orders));  // no takeUntilDestroyed
}
```
Technically OK — both services are `providedIn: 'root'` and live for the entire app lifetime. But inconsistent with the style used elsewhere in the project.

---

### Task Compliance

| Acceptance criterion | Status |
|---|---|
| Logo displayed in page header | ✅ |
| No border under page header | ✅ |
| Day mode: columns `Jun 10 (Wed)` | ✅ |
| Week mode: columns `Jun 9 - Jun 15` | ✅ |
| Horizontal scroll doesn't move Work Center | ✅ |
| Status dropdown — badge for selected value | ✅ |
| Datepicker inputs — white background | ✅ |
| 1440px container centered, content from 102px | ❌ reverted by commit ffa5ba0 |
| `npm test` without regressions | ✅ |

---

### Verdict

⚠️ **Fixes needed** before PR.

Required:
1. Decide on `max-width: 1440px; margin: 0 auto` — either implement (with reason for past revert), or explicitly agree to drop this criterion.
2. Remove dead tooltip code (NgbTooltip import, `dateRange` getter, `placement`/`container` attributes, `.wo-tooltip` in styles.scss, corresponding `it` block in spec).
3. Update `log.md` — document reasons for module 4 and module 5 reverts.
4. Remove stale comment about `generateLargeTestOrders` in `work-order.service.ts`.

After fixes — **ready for PR**.

---

### PR Description (draft — after fixes)

**Title:**
```
feat(schedule): TASK-006 UI polish — logo, date formats, status badge, scroll isolation, datepicker fix
```

**Body:**
```markdown
## Summary
- Replace navbar text with logo image; remove navbar border-bottom
- Timeline header: day columns show `Jun 10 (Wed)`, week columns show `Jun 9 – Jun 15` (month-boundary aware)
- Status dropdown: selected value renders as colored badge matching work-order bar
- Datepicker date inputs inherit white background from base `.form-input`
- Work Center column stays sticky during horizontal scroll (existing `position: sticky` confirmed correct)
- Apply `padding-left: 102px` to `.schedule-page` for content alignment

## Test plan
- [ ] Logo visible in navbar, no border below navbar
- [ ] Switch Timescale → Day: header columns show `Jun 10 (Wed)` format
- [ ] Switch Timescale → Week: header columns show range `Jun 9 – Jun 15`, verify month boundary
- [ ] Open work-order panel: Status dropdown shows selected value as colored badge; date inputs are white
- [ ] Scroll timeline horizontally: Work Center column stays fixed
- [ ] `npm test` — all specs green
- [ ] (if 1440px centering is resolved) viewport > 1440px: frame centered with equal side margins
```
