# Micro-modules TASK-004: Work Order Bars Rendering Virtualization

**Total modules:** 5
**Total estimate:** 4h 30m

---

### Module 1: IntervalTree — build + query [1h] `[src/app/services]`

**Goal:** Standalone `IntervalTree` class builds a balanced tree from an array of orders
and answers queries "all orders intersecting [windowStart, windowEnd]" in O(log n + k).

**Files to create:**
- `src/app/services/interval-tree.ts` — plain TypeScript class, no Angular decorators

**Implementation steps:**

1. Define private node interface:
   ```typescript
   interface TreeNode {
     order: WorkOrderDocument;
     maxEndISO: string;   // max endDate in subtree
     left: TreeNode | null;
     right: TreeNode | null;
   }
   ```

2. Implement `build(orders: WorkOrderDocument[]): void`:
   - Sort copy by `data.startDate` (ISO strings compare lexicographically)
   - Call `buildFromSorted(sorted, 0, sorted.length - 1)` → `this.root`

3. Implement `private buildFromSorted(arr, lo, hi): TreeNode | null`:
   - `lo > hi` → `null`
   - `mid = (lo + hi) >> 1`
   - Create node for `arr[mid]`, recursively build left/right
   - `node.maxEndISO = max(node.order.data.endDate, left?.maxEndISO, right?.maxEndISO)`
   - Return node

4. Implement `query(windowStartISO: string, windowEndISO: string): WorkOrderDocument[]`:
   - Call `searchNode(this.root, windowStartISO, windowEndISO, result)`

5. Implement `private searchNode(node, winStart, winEnd, result)`:
   ```
   if node == null → return
   if node.maxEndISO < winStart → return   // entire subtree ended before window
   searchNode(node.left, ...)              // always check left subtree
   if node.order.data.startDate <= winEnd:
     if node.order.data.endDate >= winStart → result.push(node.order)
     searchNode(node.right, ...)           // right only if start ≤ winEnd
   ```

**Verification:**
1. `npx tsc --noEmit` — no type errors
2. Unit test: build 5 orders, query with window in middle → only intersecting
3. Boundary test: window outside all orders → empty array
4. Pruning test: orders before 2020, window 2026 → maxEndISO < winStart → 0 tree iterations

**Dependencies:** none

---

### Module 2: VirtualizationService — tree ownership, renderWindow, hasOverlap [1h] `[src/app/services]`

**Goal:** `VirtualizationService` automatically syncs the tree with `workOrders$`
and provides a unified API for rendering and overlap validation.

**Files to create:**
- `src/app/services/virtualization.service.ts`

**Implementation steps:**

1. Create `@Injectable({ providedIn: 'root' })` class, inject `WorkOrderService`:
   ```typescript
   private readonly tree = new IntervalTree();
   constructor(wo: WorkOrderService) {
     wo.workOrders$.subscribe(orders => this.tree.build(orders));
   }
   ```

2. Implement `computeRenderWindow(scrollLeft, containerWidth, geo: TimelineGeometry)`:
   ```
   CENTER_COL = 382
   visLeftPx   = max(0, scrollLeft - CENTER_COL)
   visRightPx  = scrollLeft + containerWidth - CENTER_COL
   visRange    = visRightPx - visLeftPx
   winLeftPx   = max(0, visLeftPx  - 2 * visRange)
   winRightPx  = min(geo.totalWidth, visRightPx + 2 * visRange)
   windowStart = addDays(geo.timelineStart, floor(winLeftPx  / geo.pxPerDay))
   windowEnd   = addDays(geo.timelineStart, ceil(winRightPx  / geo.pxPerDay))
   return { windowStartISO: toISO(windowStart), windowEndISO: toISO(windowEnd) }
   ```

3. Implement `queryVisible(windowStartISO, windowEndISO)`:
   - Delegate to `this.tree.query(windowStartISO, windowEndISO)`

4. Implement `hasOverlap(data: WorkOrderData, ignoreId?: string): boolean`:
   - `candidates = this.tree.query(data.startDate, data.endDate)`
   - Filter: `c.data.workCenterId === data.workCenterId && c.docId !== ignoreId`
     `&& c.data.startDate <= data.endDate && c.data.endDate >= data.startDate`
   - Return `candidates.some(...)`

5. Add private helpers `addDays(date, n)` and `toISO(date)`.

**Verification:**
1. `npx tsc --noEmit`
2. Unit test `computeRenderWindow`: scrollLeft=1000, containerWidth=1200, geo with pxPerDay=20 → verify windowStartISO/windowEndISO
3. Unit test `hasOverlap`: order wc-1 Jun1–Jun10 in tree; verify overlap/non-overlap/ignoreId

**Dependencies:** Module 1

---

### Module 3: SchedulePageComponent — visibleOrdersMap + rAF throttle [1h 30m] `[src/app/pages]`

**Goal:** Component stores `visibleOrdersMap: Map<centerId, WorkOrderDocument[]>`,
updates it on scroll (rAF throttle) and on order changes.
`ordersForCenter(centerId)` — O(1) lookup. `trackBy` on bars.

**Files to modify:**
- `src/app/pages/schedule-page/schedule-page.component.ts`
- `src/app/pages/schedule-page/schedule-page.component.html`

**Implementation steps:**

1. Inject `VirtualizationService`. Add fields:
   ```typescript
   visibleOrdersMap = new Map<string, WorkOrderDocument[]>();
   private rafPending = false;
   ```

2. Subscribe to `workOrders$` via `takeUntilDestroyed()`:
   ```typescript
   private readonly destroyRef = inject(DestroyRef);
   // in constructor or ngOnInit:
   this.workOrderService.workOrders$
     .pipe(takeUntilDestroyed(this.destroyRef))
     .subscribe(() => this.updateVisibleOrders());
   ```

3. Implement `updateVisibleOrders()`:
   ```typescript
   private updateVisibleOrders(): void {
     const el = this.scrollContainer?.nativeElement;
     const scrollLeft = el?.scrollLeft ?? 0;
     const containerWidth = el?.clientWidth ?? window.innerWidth;
     const win = this.virtService.computeRenderWindow(scrollLeft, containerWidth, this.geometry);
     const filtered = this.virtService.queryVisible(win.windowStartISO, win.windowEndISO);
     const map = new Map<string, WorkOrderDocument[]>();
     for (const o of filtered) {
       const bucket = map.get(o.data.workCenterId) ?? [];
       bucket.push(o);
       map.set(o.data.workCenterId, bucket);
     }
     this.visibleOrdersMap = map;
   }
   ```

4. Update `onScroll()` — add rAF throttle and call `updateVisibleOrders`:
   ```typescript
   onScroll(): void {
     // ... existing expand code (TASK-003) unchanged ...

     if (!this.rafPending) {
       this.rafPending = true;
       requestAnimationFrame(() => {
         this.updateVisibleOrders();
         this.rafPending = false;
       });
     }
   }
   ```

5. In `onScaleChange()` add `this.updateVisibleOrders()` after `buildGeometry`.

6. In `ngAfterViewInit()` add `this.updateVisibleOrders()` after `scrollToToday`.

7. Replace `ordersForCenter`:
   ```typescript
   ordersForCenter(centerId: string): WorkOrderDocument[] {
     return this.visibleOrdersMap.get(centerId) ?? [];
   }
   ```

8. In HTML — remove `orders` parameter from `ordersForCenter` call and add `trackBy`:
   ```html
   <ng-container>   <!-- remove *ngIf="workOrders$ | async as orders" -->
     <div class="schedule-row" *ngFor="let center of workCenters">
       ...
       <app-work-order-bar
         *ngFor="let order of ordersForCenter(center.docId); trackBy: trackByOrderId"
         ...>
   ```
   Add method: `trackByOrderId(_: number, o: WorkOrderDocument): string { return o.docId; }`

**Verification:**
1. `npm start` → open browser
2. Console: `document.querySelectorAll('app-work-order-bar').length` with default 10 orders — count matches visible window
3. Scroll → bars appear/disappear without flickering
4. Switch scale → window recalculates correctly
5. Today button → works

**Dependencies:** Module 2

---

### Module 4: WorkOrderPanelComponent — validation via VirtualizationService [30m] `[src/app/components]`

**Goal:** Replace O(n) `TimelineService.hasOverlap(data, snapshot, ignoreId)`
with O(log n + k) `VirtualizationService.hasOverlap(data, ignoreId)`.
Remove dependency on `TimelineService` and `workOrderService.snapshot` from panel.

**Files to modify:**
- `src/app/components/work-order-panel/work-order-panel.component.ts`

**Implementation steps:**

1. Add `private readonly virtService = inject(VirtualizationService)`.

2. Remove `private readonly timelineService = inject(TimelineService)`.

3. In `onSubmit()` replace:
   ```typescript
   // before:
   if (this.timelineService.hasOverlap(data, this.workOrderService.snapshot, ignoreId))
   // after:
   if (this.virtService.hasOverlap(data, ignoreId))
   ```

4. Remove `TimelineService` import from file.

**Verification:**
1. `npx tsc --noEmit`
2. Create order with overlap → overlap error message appears
3. Create order without overlap → saves correctly
4. Edit existing order → own `docId` is ignored, overlap with others detected

**Dependencies:** Module 2

---

### Module 5: Cleanup + 10k seed generator [30m] `[src/app/services]`

**Goal:** Remove now-unused `TimelineService.hasOverlap` and `WorkOrderService.snapshot`.
Add `generateLargeTestOrders(count)` for acceptance test with 10k orders.

**Files to modify:**
- `src/app/services/timeline.service.ts` — remove `hasOverlap` method
- `src/app/services/work-order.service.ts` — remove `snapshot` getter
- `src/app/services/seed-data.ts` — add `generateLargeTestOrders`

**Implementation steps:**

1. In `timeline.service.ts` remove `hasOverlap` method (lines 74–78).

2. In `work-order.service.ts` remove `snapshot` getter (lines 17–19).

3. In `seed-data.ts` add after `SEED_WORK_ORDERS`:
   ```typescript
   export function generateLargeTestOrders(count: number): WorkOrderDocument[] {
     const centerIds = SEED_WORK_CENTERS.map(wc => wc.docId);
     const statuses: WorkOrderStatus[] = ['open', 'in_progress', 'complete', 'blocked'];
     const orders: WorkOrderDocument[] = [];
     for (let i = 0; i < count; i++) {
       const startOffset = Math.floor(Math.random() * 730) - 365; // ±1 year
       const duration    = Math.floor(Math.random() * 30) + 1;    // 1–30 days
       orders.push({
         docId: `gen-${i}`,
         docType: DOC_TYPE.WORK_ORDER,
         data: {
           name: `Order ${i}`,
           workCenterId: centerIds[i % centerIds.length],
           status: statuses[i % statuses.length],
           startDate: daysFromToday(startOffset),
           endDate: daysFromToday(startOffset + duration),
         },
       });
     }
     return orders;
   }
   ```

4. In `work-order.service.ts` add comment in `loadFromStorage()`:
   ```typescript
   // For acceptance test: replace SEED_WORK_ORDERS with generateLargeTestOrders(10_000)
   return raw ? (JSON.parse(raw) as WorkOrderDocument[]) : SEED_WORK_ORDERS;
   ```

5. Run `npx tsc --noEmit` — verify removed methods are not referenced anywhere.
   Run `npm test -- --watch=false` — all tests passing.

**Verification:**
1. `npx tsc --noEmit` — ok
2. `npm test -- --watch=false` — all tests passing (including `timeline.service.spec.ts`)
3. Temporarily replace `SEED_WORK_ORDERS` with `generateLargeTestOrders(10_000)` → `npm start` → verify smoothness

**Dependencies:** Modules 3, 4
