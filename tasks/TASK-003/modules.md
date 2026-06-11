# Micro-modules TASK-003: Timeline Infinite Scroll

**Total modules:** 2
**Total estimate:** 3h 0m

---

### Module 1: TimelineService — prependColumns / appendColumns [1h 30m] `[src/app/services]`

**Goal:** Service can expand geometry left and right. Both methods can be called
in console/test and verified to return correct `TimelineGeometry` with
correct `timelineStart`, `timelineEnd`, `totalWidth` and column set.

**Files to modify:**
- `src/app/services/timeline.service.ts` — add two public methods and private increment constants

**Implementation steps:**

1. Add private constants at the start of the service:
   ```typescript
   private static readonly EXPAND: Record<Timescale, number> = { day: 14, week: 8, month: 6 };
   ```

2. Implement `prependColumns(geo: TimelineGeometry, scale: Timescale): TimelineGeometry`:
   - Calculate new `newStart` = `geo.timelineStart - EXPAND[scale]` units
   - Generate columns from `newStart` to `geo.timelineStart - 1 unit`
   - Return new object: `{ ...geo, columns: [...newCols, ...geo.columns], timelineStart: newStart, totalWidth: geo.totalWidth + addedWidth }`

3. Implement `appendColumns(geo: TimelineGeometry, scale: Timescale): TimelineGeometry`:
   - Calculate new `newEnd` = `geo.timelineEnd + EXPAND[scale]` units
   - Generate columns from `geo.timelineEnd + 1 unit` to `newEnd`
   - Return new object: `{ ...geo, columns: [...geo.columns, ...newCols], timelineEnd: newEnd, totalWidth: geo.totalWidth + addedWidth }`

4. Reuse private methods `dayColumns`/`weekColumns`/`monthColumns` — they already exist,
   but accept `today: Date`. Add helper `buildColumnsInRange(scale, from, to)` or
   inline generation analogous to existing methods.

**Verification:**
1. Open DevTools → Console
2. Call (via hack or unit test): `timelineService.prependColumns(geo, 'week')`
3. Expected: `timelineStart` shifted 8 weeks back, `columns.length` increased by 8, `totalWidth` grew

**Dependencies:** none

---

### Module 2: SchedulePageComponent — scroll listener + compensation [1h 30m] `[src/app/pages]`

**Goal:** When scrolling to right edge timeline expands right without jump.
When scrolling to left edge — expands left, scroll position preserved.
Today button continues to correctly center the view.

**Files to modify:**
- `src/app/pages/schedule-page/schedule-page.component.ts` — `ChangeDetectorRef`, `onScroll()`, `expanding`
- `src/app/pages/schedule-page/schedule-page.component.html` — `(scroll)="onScroll()"` on `.schedule-scroll`

**Implementation steps:**

1. In HTML add `(scroll)="onScroll()"` to `<div class="schedule-scroll" #scrollContainer>`:
   ```html
   <div class="schedule-scroll" #scrollContainer (scroll)="onScroll()">
   ```

2. In component inject `ChangeDetectorRef`:
   ```typescript
   private readonly cdr = inject(ChangeDetectorRef);
   ```

3. Add guard flag:
   ```typescript
   private expanding = false;
   ```

4. Implement `onScroll()`:
   ```typescript
   onScroll(): void {
     if (this.expanding) return;
     const el = this.scrollContainer.nativeElement;
     const threshold = 300;

     if (el.scrollLeft < threshold) {
       this.expanding = true;
       const newGeo = this.timelineService.prependColumns(this.geometry, this.scale);
       const addedWidth = newGeo.totalWidth - this.geometry.totalWidth;
       this.geometry = newGeo;
       this.cdr.detectChanges();
       el.scrollLeft += addedWidth;
       this.expanding = false;
     }

     if (el.scrollLeft + el.clientWidth > el.scrollWidth - threshold) {
       this.expanding = true;
       this.geometry = this.timelineService.appendColumns(this.geometry, this.scale);
       this.expanding = false;
     }
   }
   ```

5. Ensure `scrollToToday()` is not broken: `todayLineLeft` is recalculated from the current `geometry.timelineStart` — no changes needed.

**Verification:**
1. `npm start` → open browser
2. Scroll right to the end → timeline should expand (new columns appear on the right)
3. Scroll left to the end → new columns appear on the left, scroll position doesn't jump
4. Press Today button → view centers on current date
5. Create order → after saving bar is at correct position
6. Switch scale → geometry resets, scroll to Today works

**Dependencies:** Module 1
