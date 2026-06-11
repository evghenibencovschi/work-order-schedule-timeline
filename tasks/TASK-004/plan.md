# Plan — TASK-004: Work Order Bars Rendering Virtualization

## Goal

Replace O(n) rendering of all bars with horizontal virtualization via IntervalTree.
In DOM at any moment only bars that fall within the render window (visible range + 2× buffer).
Additionally: overlap validation on create/edit is migrated to O(log n + k).

---

## Files to Create / Modify

| File | Action |
|---|---|
| `src/app/services/interval-tree.ts` | **Create** — plain class, no Angular |
| `src/app/services/virtualization.service.ts` | **Create** — @Injectable, manages the tree |
| `src/app/services/seed-data.ts` | Modify — add `generateLargeTestOrders(count)` |
| `src/app/services/timeline.service.ts` | Modify — remove `hasOverlap` |
| `src/app/services/work-order.service.ts` | Modify — remove `snapshot` |
| `src/app/pages/schedule-page/schedule-page.component.ts` | Modify — visibleOrdersMap, rAF throttle, takeUntilDestroyed |
| `src/app/pages/schedule-page/schedule-page.component.html` | Modify — ordersForCenter without async parameter, trackBy |
| `src/app/components/work-order-panel/work-order-panel.component.ts` | Modify — replace TimelineService.hasOverlap with VirtualizationService |

---

## Key Architecture Decisions

### 1. IntervalTree — augmented BST built via median split

Sort orders by `startDate` (ISO strings compare lexicographically).
Build balanced tree by recursive median selection — guaranteed O(log n) depth without rebalancing logic.

Each node stores `maxEndDate` of the subtree. Query algorithm:
- `maxEndDate < windowStart` → prune entire subtree
- `startDate > windowEnd` → prune right subtree
- Resulting complexity: O(log n + k)

Rebuild on every data change (< 5ms for 10k orders). Incremental insert/delete not implemented — static-build tree is simpler and more correct.

### 2. VirtualizationService — single point for rendering and validation

Subscribes to `WorkOrderService.workOrders$` in constructor (root service, unsubscribe not needed).
On every order change calls `tree.build(orders)`.

Public interface:
- `computeRenderWindow(scrollLeft, containerWidth, geo)` → `{ windowStartISO, windowEndISO }`
- `queryVisible(windowStartISO, windowEndISO)` → `WorkOrderDocument[]`
- `hasOverlap(data, ignoreId?)` → `boolean` — replaces `TimelineService.hasOverlap`

Render window: buffer = 2× visible range on each side:
```
visibleLeftPx  = max(0, scrollLeft − CENTER_COL_WIDTH)
visibleRightPx = scrollLeft + containerWidth − CENTER_COL_WIDTH
windowLeftPx   = max(0, visibleLeftPx − 2 × visibleRange)
windowRightPx  = min(totalWidth, visibleRightPx + 2 × visibleRange)
```
px → ISO date conversion via `pxPerDay` + `timelineStart`.

### 3. SchedulePageComponent — visibleOrdersMap + rAF throttle

Subscribes to `workOrders$` via `takeUntilDestroyed()`.
On order or scroll change calls `updateVisibleOrders()`:
- requests `virtService.queryVisible(window)` → filtered array
- builds `Map<centerId, WorkOrderDocument[]>` in one pass

`ordersForCenter(centerId)` → O(1) Map lookup.
Scroll throttle via `requestAnimationFrame` (not on every pixel).
`trackBy: (_, o) => o.docId` on bar `*ngFor`.

### 4. WorkOrderPanelComponent — validation via VirtualizationService

```typescript
// before: O(n) via TimelineService + WorkOrderService.snapshot
this.timelineService.hasOverlap(data, this.workOrderService.snapshot, ignoreId)

// after: O(log n + k) via VirtualizationService
this.virtService.hasOverlap(data, ignoreId)
```

### 5. Compatibility with TASK-003

When prepend/append (TASK-003) `this.geometry` changes → `updateVisibleOrders()` is called
after every expansion in `onScroll()`. Render window recalculated from new `timelineStart`.

---

## Expected Result

- 10,000 orders: timeline opens and scrolls without lag
- In DOM at any moment ≤ ~(visible + 4× buffer) bars
- Overlap validation on create/edit: O(log n + k) instead of O(n)
- `TimelineService.hasOverlap` and `WorkOrderService.snapshot` — removed
