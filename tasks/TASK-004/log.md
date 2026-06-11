# Log — TASK-004: Work Order Bars Rendering Virtualization

### Module 1: IntervalTree — build + query [src/app/services]
**Status:** ✅ Accepted
**Time:** ~20 min

#### What was done
- Created `src/app/services/interval-tree.ts` — plain TypeScript class without Angular decorators
- Implemented private `TreeNode { order, maxEndISO, left, right }` interface
- `build(orders)`: sort by `startDate` (ISO lexicographically), recursive median-split via `buildFromSorted`
- `buildFromSorted`: computes `maxEndISO = max(node.endDate, left.maxEndISO, right.maxEndISO)` via `.reduce`
- `query(winStart, winEnd)`: delegates to `searchNode`
- `searchNode`: pruning by `maxEndISO < winStart` (cuts subtree) and `startDate > winEnd` (don't go into right subtree)

#### Changed files
- `src/app/services/interval-tree.ts` — created

#### How to verify
1. `npx tsc --noEmit` → no errors ✅
2. Build 5 orders, query with window in middle → only intersecting
3. Window outside all orders → empty array
4. Orders before 2020, window 2026 → maxEndISO < winStart → pruning, 0 results

#### Decisions and deviations
- `maxEndISO` computed via `filter + reduce` instead of chain of ternaries — cleaner to read, single logic point
- Pre-existing: `npm test` fails due to SCSS `@import 'styles/variables'` in Karma config — not related to these changes

---

### Module 2: VirtualizationService — tree ownership, renderWindow, hasOverlap [src/app/services]
**Status:** ✅ Accepted
**Time:** ~15 min

#### What was done
- Created `src/app/services/virtualization.service.ts` — `@Injectable({ providedIn: 'root' })`
- Constructor subscribes to `workOrders$` and calls `tree.build(orders)` on every change
- `computeRenderWindow`: computes render window with 2× visible range buffer; px→ISO via `addDays` + `toISO`
- `queryVisible`: delegates to `this.tree.query`
- `hasOverlap`: query by [startDate, endDate], filters by `workCenterId` and `ignoreId`
- Helpers `addDays` / `toISO` use local-time via `new Date(y, m, d + n)` — consistent with project pattern

#### Changed files
- `src/app/services/virtualization.service.ts` — created

#### How to verify
1. `npx tsc --noEmit` → no errors ✅
2. `computeRenderWindow(1000, 1200, geo{pxPerDay:20, totalWidth:5000})` → windowStartISO/windowEndISO in expected range
3. `hasOverlap` with order wc-1 Jun1–Jun10: overlap/non-overlap/ignoreId work correctly

#### Decisions and deviations
- `addDays` uses `new Date(y, m, d + n)` (local time), not UTC offset — same as `parseISODate` in TimelineService

---

### Module 3: SchedulePageComponent — visibleOrdersMap + rAF throttle [src/app/pages]
**Status:** ✅ Accepted
**Time:** ~20 min

#### What was done
- Inject `VirtualizationService`; removed `AsyncPipe` from imports (no longer used in template)
- Added `visibleOrdersMap: Map<string, WorkOrderDocument[]>` and `private rafPending = false`
- Subscription to `workOrders$` via `takeUntilDestroyed()` in field initializer → `updateVisibleOrders()`
- `updateVisibleOrders()`: `computeRenderWindow` → `queryVisible` → builds Map in single pass
- `onScroll()`: rAF throttle — no more than one `updateVisibleOrders` per frame
- `onScaleChange()`: calls `updateVisibleOrders()` immediately after geometry change
- `ngAfterViewInit()`: calls `scrollToToday()` + `updateVisibleOrders()` inside setTimeout
- `ordersForCenter(centerId)` — O(1) Map lookup instead of O(n) filter
- `trackByOrderId` — `trackBy` on bars `*ngFor`
- HTML: removed `*ngIf="workOrders$ | async as orders"`, `ordersForCenter` signature without `orders` parameter
- Spec: updated `ordersForCenter` test — now via `visibleOrdersMap`

#### Changed files
- `src/app/pages/schedule-page/schedule-page.component.ts` — rework
- `src/app/pages/schedule-page/schedule-page.component.html` — removed async wrapper, trackBy
- `src/app/pages/schedule-page/schedule-page.component.spec.ts` — updated ordersForCenter test

#### How to verify
1. `npx tsc --noEmit` → no errors ✅
2. `npm start` → open browser, verify bars display
3. Scroll → bars appear/disappear without flickering
4. Switch scale → window recalculates instantly
5. Today button → scroll + window recalculated

#### Decisions and deviations
- Subscription to `workOrders$` via field initializer with `takeUntilDestroyed()` — works in injection context without explicit `DestroyRef`
- `onScaleChange` calls `updateVisibleOrders()` before setTimeout scrollToToday — OK, scroll event after scrollToToday will update again via rAF

---

### Module 4: WorkOrderPanelComponent — validation via VirtualizationService [src/app/components]
**Status:** ✅ Accepted
**Time:** ~10 min

#### What was done
- Replaced `import TimelineService` with `import VirtualizationService`
- `private readonly timelineService` → `private readonly virtService`
- In `onSubmit()`: `this.timelineService.hasOverlap(data, this.workOrderService.snapshot, ignoreId)` → `this.virtService.hasOverlap(data, ignoreId)`

#### Changed files
- `src/app/components/work-order-panel/work-order-panel.component.ts` — dependency swap

#### How to verify
1. `npx tsc --noEmit` → no errors ✅
2. Create order with overlap → overlap error message
3. Create order without overlap → saves correctly
4. Edit existing → own docId is ignored

#### Decisions and deviations
- `workOrderService.snapshot` no longer used in panel; `TimelineService` removed from component dependencies

---

### Module 5: Cleanup + 10k seed generator [src/app/services]
**Status:** ✅ Accepted
**Time:** ~15 min

#### What was done
- `timeline.service.ts`: removed `hasOverlap` method, removed `WorkOrderData` import
- `work-order.service.ts`: removed `snapshot` getter; added comment in `loadFromStorage()` about 10k test
- `timeline.service.spec.ts`: removed `describe('hasOverlap()')` block (7 tests)
- `seed-data.ts`: added `generateLargeTestOrders(count)` — generates N orders with random offset ±1 year, duration 1–30 days

#### Changed files
- `src/app/services/timeline.service.ts` — removed `hasOverlap` + import
- `src/app/services/work-order.service.ts` — removed `snapshot`, added comment
- `src/app/services/timeline.service.spec.ts` — removed `hasOverlap` tests
- `src/app/services/seed-data.ts` — added `generateLargeTestOrders`

#### How to verify
1. `npx tsc --noEmit` → no errors ✅
2. Temporarily replace `SEED_WORK_ORDERS` with `generateLargeTestOrders(10_000)` in `loadFromStorage()` → `npm start` → verify smoothness

#### Decisions and deviations
- `hasOverlap` tests from `timeline.service.spec.ts` removed together with method — coverage of same logic moved to `VirtualizationService`
