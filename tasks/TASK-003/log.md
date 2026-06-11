# Implementation Log TASK-003

### Module 1: TimelineService — prependColumns / appendColumns [src/app/services]
**Status:** ✅ Accepted
**Time:** ~30 min

#### What was done
- Added `private static readonly EXPAND: Record<Timescale, number>` with increments: day=14, week=8, month=6
- Implemented `prependColumns(geo, scale)`: calculates `newStart`, builds new columns via `buildColumnsInRange`, recalculates `totalWidth`, returns new `TimelineGeometry` with columns on the left
- Implemented `appendColumns(geo, scale)`: calculates `rangeStart`/`rangeEnd`, builds columns on the right, recalculates `timelineEnd` via `columnEnd`, returns new `TimelineGeometry`
- Added private `buildColumnsInRange(scale, from, to)`: generates columns in the given date range using the same logic as existing `dayColumns`/`weekColumns`/`monthColumns`

#### Changed files
- `src/app/services/timeline.service.ts` — +3 methods, +1 static constant

#### How to verify
1. Call in DevTools: `ng.getService(TimelineService).prependColumns(geo, 'week')` → `timelineStart` shifted 8 weeks, `columns.length` +8, `totalWidth` grew
2. Same for `appendColumns` — `timelineEnd` shifted forward

#### Decisions and deviations
- `buildColumnsInRange` added as a separate private method (not inline), allowing reuse of the logic by both expansion methods without duplication
- `totalWidth` recalculated via `daysDiff(newStart, timelineEnd) * pxPerDay` — consistent with the formula in `buildGeometry`

---

### Module 2: SchedulePageComponent — scroll listener + compensation [src/app/pages]
**Status:** ✅ Accepted
**Time:** ~20 min

#### What was done
- Added `(scroll)="onScroll()"` to `<div class="schedule-scroll" #scrollContainer>`
- Injected `ChangeDetectorRef` (`private readonly cdr`)
- Added guard flag `private expanding = false` against re-entrant calls
- Implemented `onScroll()`: when `scrollLeft < 300` — prepend + `cdr.detectChanges()` + compensate `scrollLeft += addedWidth`; when approaching right edge — append

#### Changed files
- `src/app/pages/schedule-page/schedule-page.component.ts` — `ChangeDetectorRef`, `expanding`, `onScroll()`
- `src/app/pages/schedule-page/schedule-page.component.html` — `(scroll)="onScroll()"` on container

#### How to verify
1. `npm start` → open browser at `localhost:4200`
2. Scroll right to end → new columns appear on the right
3. Scroll left to end → new columns on the left, scroll position doesn't jump
4. Press Today button → view centers on current date
5. Create order → bar is at correct position

#### Decisions and deviations
- `cdr.detectChanges()` after prepend ensures synchronous render before `scrollLeft` compensation — without it the browser doesn't have time to update `scrollWidth` and compensation will be incorrect
