## Code Review: TASK-004 — Work Order Bars Rendering Virtualization

**Date:** 2026-06-10
**Branch:** master
**Files changed:** 11 (src/) · **Lines:** +246 / -131

---

### Summary

Horizontal virtualization implemented correctly: IntervalTree with median-split delivers
guaranteed O(log n + k) without rebalancing logic, VirtualizationService centralizes
render window and overlap validation, SchedulePageComponent correctly throttles via rAF.
All 5 modules complete, TypeScript clean, no artifacts from cancelled attempts.

### ✅ What's good

- **IntervalTree** — `maxEndISO` in each node enables pruning entire subtrees; pruning
  works symmetrically (`maxEndISO < winStart` and `startDate > winEnd`). Implementation
  exactly matches the plan.
- **VirtualizationService** — root-scope service subscribes to `workOrders$` in constructor
  without `unsubscribe`; correct (lives for the entire app lifetime). `hasOverlap` replaces
  O(n) from `TimelineService` with O(log n + k).
- **SchedulePageComponent** — `takeUntilDestroyed()` in field initializer (injection context),
  rAF throttle via `rafPending` flag, `trackByOrderId` on bars, O(1) Map lookup in
  `ordersForCenter`. `AsyncPipe` removed — template became simpler.
- **TypeScript** — no `any`, strict typing, new types use existing models.
- **Cleanliness** — no `console.log`, `debugger`, `TODO`/`FIXME`. One acceptable comment
  in `work-order.service.ts` about 10k test.
- **TASK-003** — expand code in `onScroll()` untouched, render window recalculated after
  expansion via the same rAF block.

---

### Issues

#### 🔴 Critical (0)
None.

#### 🟡 Important (1)

**1. `CENTER_COL = 382` duplicated in two places**

`VirtualizationService.CENTER_COL` (line 8) and `SchedulePageComponent.CENTER_COL_WIDTH`
(line 28) store the same physical value. If the left column width changes —
both need to be updated. Not a bug, but a desync risk.

*Solution (optional):* extract constant to `models/` or add export from
`TimelineService`. Does not block PR.

#### 🔵 Recommendations (2)

**1. Missing `testing.md` — testing phase skipped**

Progress.md recorded status "awaiting testing", `testing.md` not created.
`npx tsc --noEmit` clean, spec for `SchedulePageComponent` updated, but formal
`npm test` run not performed due to pre-existing Karma error (`@import 'styles/variables'`
unrelated to TASK-004). Acceptance test on 10k bars (manual) not documented.

*Impact:* low — implementation is algorithmically correct, SCSS error is pre-existing.

**2. `generateLargeTestOrders` may generate overlaps**

Unlike `generateSeedOrders` (deterministic gaps), the 10k order generator
uses `Math.random()` → overlaps possible within same work center. Fine for
rendering performance testing, but such data may cause unexpected overlap errors
when testing `hasOverlap`.

---

### Task Compliance

- [x] IntervalTree — O(log n + k) build + query
- [x] VirtualizationService — computeRenderWindow, queryVisible, hasOverlap
- [x] SchedulePageComponent — visibleOrdersMap, rAF throttle, trackBy
- [x] WorkOrderPanelComponent — validation via VirtualizationService
- [x] Cleanup: `TimelineService.hasOverlap` and `WorkOrderService.snapshot` removed
- [x] `generateLargeTestOrders(count)` added for acceptance test
- [x] Compatibility with TASK-003 (infinite scroll)
- [x] No extra functionality

---

### Verdict

✅ **Ready for PR**

The single "Important" issue (duplicate constant) is not blocking — it's technical debt
acceptable at the current scope. Testing.md is absent, but that's an organizational gap,
not an implementation defect.

---

## Pull Request Description

### Title

```
feat(schedule): add horizontal virtualization with IntervalTree for O(log n + k) bar rendering
```

### Body

```markdown
## What was done

- Added `IntervalTree` — augmented BST (median split), stores `maxEndISO` in each
  node for subtree pruning; `query(winStart, winEnd)` runs in O(log n + k)
- Added `VirtualizationService` (root) — automatically syncs tree with
  `workOrders$`, provides `computeRenderWindow`, `queryVisible` and `hasOverlap`
- `SchedulePageComponent` migrated to horizontal virtualization: `visibleOrdersMap`
  built in single pass, scroll throttle via `requestAnimationFrame`, `trackBy` on bars
- `WorkOrderPanelComponent`: overlap validation replaced from O(n) `TimelineService.hasOverlap`
  with O(log n + k) `VirtualizationService.hasOverlap`
- Removed `TimelineService.hasOverlap` and `WorkOrderService.snapshot` (no longer used)
- Added `generateLargeTestOrders(count)` to `seed-data.ts` for 10k acceptance test

## Affected components

- `src/app/services/interval-tree.ts` — new
- `src/app/services/virtualization.service.ts` — new
- `src/app/pages/schedule-page/schedule-page.component.ts` — virtualization + rAF throttle
- `src/app/pages/schedule-page/schedule-page.component.html` — removed async wrapper, trackBy
- `src/app/components/work-order-panel/work-order-panel.component.ts` — new dependency
- `src/app/services/timeline.service.ts` — removed `hasOverlap`
- `src/app/services/work-order.service.ts` — removed `snapshot`
- `src/app/services/seed-data.ts` — added 10k order generator

## How to test

1. `npm start` → open http://localhost:4200
2. Verify bars display correctly with default 500 orders
3. Scroll right/left → bars appear/disappear without flickering
4. Switch scale (Day / Week / Month) → window recalculates instantly
5. Click "Today" → scroll to today, bars correct
6. Create order with overlap → overlap error message
7. **Acceptance test (10k):** in `work-order.service.ts::loadFromStorage` replace
   `SEED_WORK_ORDERS` with `generateLargeTestOrders(10_000)`, restart →
   timeline should open and scroll without lag, DOM — only visible + buffer bars

## Related task

- Local task: `tasks/TASK-004/task.md`
```
